import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";
import { addWeeks } from "date-fns";

import { ShipmentService, shipmentService } from "../database/service";

import { CustomRequest } from "../../../types";

import {
  generateId,
  getCommission,
  getCostFactor,
  getRandomNumbers,
  getTravelTime,
  initiateFlwPayment,
  reject,
  sendError,
  validateObjectId,
  verifyFlwPayment,
} from "../../../library";
import { MAX_DEFAULT_COUNT } from "../../../config";

import { IShipment, IShipmentModel, Shipment } from "../database";
import { Transaction } from "../../../models/transactions";
import {
  PaymentInitializationPayload,
  VirtualAccountPayload,
} from "types/utils";
import {
  NotificationService,
  NotificationType,
  notificationService,
} from "../../notification/database";
import { Types } from "mongoose";

export class ShipmentController {
  private service: ShipmentService;
  protected shipmentModel: IShipmentModel;
  private notificationService: NotificationService;

  constructor() {
    this.shipmentModel = Shipment;
    this.service = shipmentService;
    this.notificationService = notificationService;
  }

  /**
   * Creates a new shipment
   * @route {POST} /api/v1/shipment
   * @access protected
   */
  public createShipment = async (req: CustomRequest, res: Response) => {
    const user = req.session.user;

    const originLat = req.body.pickup_location.latitude;
    const originLng = req.body.pickup_location.longitude;

    const destinationLat = req.body.dropoff_location.latitude;
    const destinationLng = req.body.dropoff_location.longitude;

    const origin = `${originLat},${originLng}`;
    const destination = `${destinationLat},${destinationLng}`;

    if (origin == destination)
      sendError.BadRequestError(
        "That shipment covers zero distance. Adjust your location, and try again!"
      );

    const {
      time: { valueInMinutes },
      distance: { distanceInKilometers },
    } = await getTravelTime(origin, destination);

    let shipment_cost = getCostFactor(valueInMinutes, distanceInKilometers);

    if (user.subscription && user.subscription.active) {
      shipment_cost = getCostFactor(
        valueInMinutes,
        distanceInKilometers,
        +user.subscription.discount
      );
    }

    // Check if the delivery type is "express" and add 500 Naira to the shipment cost
    if (req.body.deliveryType === "express") {
      shipment_cost += 500;
    }

    // update shipment's intrinsic properties
    const data: Partial<IShipment> = {
      ...req.body,
      createdBy: user._id,
      tracking_number: getRandomNumbers(10).code.toString(),
      shipment_cost,
      commission: getCommission(shipment_cost),
    };

    const shipment = await this.service.addShipment(data);

    if (!shipment.rider)
      sendError.BadRequestError("you didn't select a rider for your shipment");

    const userPayload = {
      type: NotificationType.SHIPMENT_CREATED,
      shipmentId: shipment._id,
      title: "Shipment Created",
      message: `Your shipment (ID: ${shipment._id}) has been Created.`,
      recipientId: user.id,
      recipientRole: "user",
      channel: "push",
      metadata: {
        trackingUrl: `https://logistics.ng/shipments/${shipment._id}`,
      },
    };

    const riderPayload = {
      type: NotificationType.SHIPMENT_CREATED,
      shipmentId: shipment._id,
      title: "This shipment has been assign to you",
      message: `This shipment (ID: ${shipment._id}) has been assign to you.`,
      recipientId: shipment.rider,
      recipientRole: "rider",
      channel: "push",
      metadata: {
        trackingUrl: `https://logistics.ng/shipments/${shipment._id}`,
      },
    };

    await this.notificationService.createNotification(userPayload);

    await this.notificationService.createNotification(riderPayload);

    return res.status(status.CREATED).json({
      success: true,
      message: "Shipment created successfully",
      data: { shipment },
    });
  };

  /**
   * Updates a single shipment
   * @route {PATCH} /api/v1/shipment/:shipmentId
   * @access protected
   */
  public updateShipment = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    const { shipmentId } = req.params;
    if (!shipmentId) sendError.BadRequestError("Missing shipment id");
    validateObjectId(shipmentId);

    const updated_shipment = await this.service.editShipment({
      data: req.body,
      shipmentId,
      userId,
    });

    return res.status(status.CREATED).json({
      success: true,
      message: "Shipment updated successfully",
      data: { shipment: updated_shipment },
    });
  };

  /**
   * Fetches a single shipment by its id
   * @route {GET} /api/v1/shipment/:shipmentId
   * @access protected
   */
  public getSingleShipment = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    const { shipmentId } = req.params;
    const query = req.query;

    if (!shipmentId) sendError.BadRequestError("Missing shipment id");
    validateObjectId(shipmentId);

    const shipment = await this.service.findShipment({
      shipmentId,
      userId,
      query,
    });

    return res.status(status.OK).json({
      success: true,
      data: { shipment },
    });
  };

  /**
   * deletes a shipment
   * @route {DELETE} /api/v1/shipment/:shipmentId
   * @access protected
   */
  public deleteShipment = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    const { shipmentId } = req.params;

    if (!shipmentId) sendError.BadRequestError("Missing shipment id");
    validateObjectId(shipmentId);

    await this.service.deleteShipment({
      shipmentId,
      userId,
    });

    return res.status(status.OK).json({
      success: true,
      message: "Shipment deleted successfully",
    });
  };

  /**
   * Fetches all shipment
   * @route {GET} /api/v1/shipment
   * @access protected
   */
  public getAllShipment = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    const query = req.query;

    const { shipments, totalDocsInDB } = await this.service.findAllShipment(
      userId,
      query
    );

    return res.status(status.OK).json({
      success: true,
      data: {
        totalDocsInDB,
        nbHits: shipments.length,
        all_shipment: shipments,
      },
    });
  };

  public reviewShipment = async (req: CustomRequest, res: Response) => {
    const { shipmentId } = req.params;
    const { userId } = req.user;

    if (!shipmentId) sendError.BadRequestError("Missing shipment id");
    validateObjectId(shipmentId);

    const foundShipment = await this.service.findShipment({
      shipmentId,
      userId,
    });

    if (!foundShipment) sendError.notfoundError("That shipment was not found");

    if (foundShipment.status !== "delivered")
      sendError.BadRequestError(
        "Sorry, you can only review a completed shipment. Try again later."
      );

    const data = {
      reviewedBy: userId,
      shipmentId,
      ...req.body,
      riderId: foundShipment.rider,
    };

    const review = await this.service.reviewService.addReview(data);

    foundShipment.reviewed = true;
    await foundShipment.save();

    return res.status(status.OK).json({
      success: true,
      message: "Review submission was successful",
      data: { review },
    });
  };

  /**
   * Handles request to cancel a shipment and also cancellation reasons
   * @route {POST} /api/v1/shipment/:shipmentId/cancel
   * @access protected
   */
  public cancelShipment = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    const { shipmentId } = req.params;

    if (!shipmentId) sendError.BadRequestError("Missing shipment id");
    validateObjectId(shipmentId);

    const { shipment, user, rider, company } =
      await this.service.findActiveShipment({
        shipmentId,
        userId,
      });

    // console.log("shipment :>> ", shipment);
    // console.log("ridersCompany :>> ", company);
    // console.log("rider :>> ", rider);

    if (shipment.status === "cancelled")
      sendError.duplicateRequestError("This shipment is already cancelled");

    if (shipment.status === "delivered")
      sendError.BadRequestError("This shipment cannot be cancelled.");

    if (shipment.status === "ongoing" && shipment.rider) {
      const riderCoordinates = `${rider.address.latitude},${rider.address.longitude}`;
      const dropoffCoordinates = `${shipment.dropoff_location.latitude},${shipment.dropoff_location.longitude}`;

      const {
        distance: { distanceInMeters },
      } = await getTravelTime(dropoffCoordinates, riderCoordinates);

      // const now = Date.now();
      // const timeRange =
      //   shipment.estimatedDeliveryTime.getTime() + 5 * 60 * 1000;

      if (distanceInMeters <= 200) {
        // If this condition is met, it means that the rider is within 200 meters or 0.2 kilometers of the shipment dropoff zone. This most likely means that the rider has delivered the package but wants to cheat the system by convincing the user to cancel the shipment.
        if (
          rider.status !== "suspended" &&
          rider.defaultCount < MAX_DEFAULT_COUNT
        ) {
          rider.defaultCount += 1;

          const now = new Date(Date.now());

          if (rider.defaultCount === 3) {
            rider.status = "suspended";
            rider.suspendedAt = now;
            // After suspension, a rider's account gets reactivated in exactly 1 week by default
            rider.unsuspendAt = addWeeks(now, 1);
          }

          await rider.save();

          if (
            rider.defaultCount === MAX_DEFAULT_COUNT &&
            rider.status === "suspended"
          ) {
            // Next:  Send them a suspension email telling them that their account has been found to violate the company's terms of service and community guideline and therefore suspended for 2 weeks.
            // Also send the associated company a copy of the mail informing them of the suspension of one of their riders
          }
        }
      } else {
        // If shipment status is "ongoing", it means the rider is in possession of the package and it's almost uncommon for a user to forego their property. So user will most likely let the shipment to get delivered. But in case they go ahead to cancel their shipment, and this happens up to 3 times, they get suspended.

        if (
          user.status !== "suspended" &&
          user.defaultCount < MAX_DEFAULT_COUNT
        ) {
          user.defaultCount = user.defaultCount + 1;

          const now = new Date(Date.now());

          if (user.defaultCount === 3) {
            user.status = "suspended";
            user.suspendedAt = now;
            // After suspension, a user's account gets reactivated in exactly 1 week by default
            user.unsuspendAt = addWeeks(now, 1);
          }

          await user.save();

          if (
            user.defaultCount === MAX_DEFAULT_COUNT &&
            user.status === "suspended"
          ) {
            // Next:  Send them a suspension email telling them that their account has been found to violate the company's terms of service and community guideline and therefore suspended for 2 weeks
          }
        }
      }
    }

    let Shipment = await this.shipmentModel.findOne({
      _id: shipment._id,
    });

    if (shipment.status === "accepted" || shipment.status === "ongoing") {
      Shipment.estimatedDeliveryDuration = null;
      Shipment.estimatedDeliveryTime = null;

      Shipment.travelTimeMetadata.pickupToDropoff.text = null;
      Shipment.travelTimeMetadata.pickupToDropoff.value = null;

      Shipment.travelTimeMetadata.riderToPickup.text = null;
      Shipment.travelTimeMetadata.riderToPickup.value = null;

      Shipment.travelTimeMetadata.totalDuration.text = null;
      Shipment.travelTimeMetadata.totalDuration.value = null;
    }
    // shipment.rider = null;

    Shipment.status = "cancelled";

    Shipment.cancelledAt = new Date(Date.now());

    await Shipment.save({ validateBeforeSave: false });

    await this.service.addReasons({ ...req.body, shipmentId });

    if (userId) {
      const payload = {
        type: NotificationType.SHIPMENT_CANCELED,
        shipmentId: shipmentId,
        title: "Shipment Cancel",
        message: `Your shipment (ID: ${shipmentId}) has been Cancel.`,
        recipientId: userId,
        recipientRole: "user",
        channel: "push",
        metadata: {
          trackingUrl: `https://logistics.ng/shipments/${shipmentId}`,
        },
      };

      await this.notificationService.createNotification(payload);
    }

    if (shipment.rider._id) {
      const riderPayload = {
        type: NotificationType.SHIPMENT_CREATED,
        shipmentId: shipmentId,
        title: "Shipment cancel",
        message: `This shipment (ID: ${shipmentId}) has been assign to you.`,
        recipientId: shipment.rider._id,
        recipientRole: "rider",
        channel: "push",
        metadata: {
          trackingUrl: `https://logistics.ng/shipments/${shipmentId}`,
        },
      };

      await this.notificationService.createNotification(riderPayload);
    }

    return res.status(status.OK).json({
      success: true,
      message: "Your shipment has been cancelled",
      data: { shipment },
    });
  };

  /**
   * Handles request to resume a shipment after it was previously cancelled
   * @route {GET} /api/v1/shipment/:shipmentId/resume
   * @access protected
   */
  public resumeShipment = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    const { shipmentId } = req.params;

    if (!shipmentId) sendError.BadRequestError("Missing shipment id");
    validateObjectId(shipmentId);

    const shipment = await this.service.findShipment({ shipmentId, userId });

    if (!shipment) sendError.notfoundError("That shipment was not found");

    if (shipment.status !== "cancelled" && shipment.status !== "delivered")
      sendError.BadRequestError(
        "This shipment is active. Only cancelled shipments can be resumed."
      );

    shipment.status = "pending";
    shipment.cancelledAt = null;
    shipment.rider = null;

    await shipment.save({ validateBeforeSave: false });

    return res.status(status.OK).json({
      success: true,
      message: "Your shipment is now pending.",
      data: { shipment },
    });
  };

  /**
   * `POST` /api/v1/shipment/initiate-checkout
   * @payload {shipmentId, tracking_number, redirect_url}
   */
  public initiatePayment = async (req: CustomRequest, res: Response) => {
    const { userId } = req.user;
    const { email } = req.session.user;

    const { shipmentId, tracking_number, redirect_url } = req.body;

    if (!tracking_number || !redirect_url) {
      return sendError.BadRequestError("Missing required fields");
    }

    if (!shipmentId) sendError.BadRequestError("Missing shipment id");
    validateObjectId(shipmentId);

    const shipment = await this.service.findShipment({ shipmentId, userId });

    if (shipment.payment.method === "cash")
      sendError.BadRequestError("champ you already select cash payment");

    if (shipment.status === "cancelled")
      sendError.duplicateRequestError("This shipment is already cancelled");

    const tx_ref = `SHIP-${generateId(6)}`;

    // const payload: VirtualAccountPayload = {
    //   tx_ref,
    //   redirect_url,
    //   email: shipment.sender.email,
    //   amount: shipment.shipment_cost,
    //   fullname: `${shipment.sender.name}`,
    //   phone_number:`${shipment.sender.phone}`,
    //   meta: {
    //     consumer_id: userId,
    //     shipmentId,
    //   },
    //   customizations: {
    //     logo: "https://res.cloudinary.com/doszbexiw/image/upload/v1721584228/hireus-logistics/0317C5DF-7F2A-49B2-91F9-766CB87042B9_ipc23w.jpg",
    //     title: "HireUs Logistics",
    //   },
    //   currency: "NGN",
    //   is_permanent: false
    // };

    const payload: PaymentInitializationPayload = {
      tx_ref,
      redirect_url,
      amount: shipment.shipment_cost.toString(),
      customer: {
        email,
        name: `${shipment.sender.name}`,
        phonenumber: `${shipment.sender.phone}`,
      },
      meta: {
        consumer_id: userId,
        shipmentId,
        // payment_method: "bank_transfer",
      },
      customizations: {
        logo: "https://res.cloudinary.com/doszbexiw/image/upload/v1721584228/hireus-logistics/0317C5DF-7F2A-49B2-91F9-766CB87042B9_ipc23w.jpg",
        title: "HireUs Logistics",
      },
      payment_options: "banktransfer",
      // payment_options: "card banktransfer nqr account",

      currency: "NGN",
    };

    const paymentUrl = await initiateFlwPayment(payload);

    const transac = await Transaction.create({
      type: "user-checkout",
      customer_id: userId,
      amount: shipment.shipment_cost.toString(),
      ref: tx_ref,
      shipment_tracking: shipment.tracking_number,
    });

    res.status(status.OK).json({
      success: true,
      message: "Redirect to the provided url to complete checkout",
      data: { paymentUrl },
    });
  };

  /**
   * `POST` /subscription-callback
   * @payload {status, tx_ref, transaction_id}
   */
  public handlePaymentCallBack = async (req: CustomRequest, res: Response) => {
    const { status, tx_ref, transaction_id } = req.body;

    if (status === "successful" || status === "completed") {
      const transactionDetails = await Transaction.findOne({
        ref: tx_ref,
      });

      if (!transactionDetails)
        sendError.notfoundError("This transaction was not found");

      if (transactionDetails.status)
        sendError.duplicateRequestError(
          "This transaction has already been approved"
        );

      const response = await verifyFlwPayment(transaction_id);

      if (
        response.data.status === "successful" &&
        response.data.amount === +transactionDetails.amount &&
        response.data.currency === "NGN"
      ) {
        // Success! Confirm the customer's payment
        //   Send user a confirmation email
        transactionDetails.status = true;
        transactionDetails.transaction_id = transaction_id;
        await transactionDetails.save();

        const shipment = await this.service.findShipmentByTracking(
          transactionDetails.shipment_tracking
        );
        if (!shipment) return sendError.notfoundError("Shipment not found");

        shipment.status = "accepted"; // Set payment status as accepted
        await shipment.save();

        return res.status(200).json({
          success: "true",
          message: "Payment successful",
          data: { transaction: transactionDetails },
        });
      } else {
        // Inform the customer their payment was unsuccessful
        sendError.BadRequestError(
          "Sorry, this transaction could not be verified."
        );
      }

      return res.status(500).json({
        success: false,
        message: "Something went wrong, try again later.",
      });
    }
  };
}

/** Class containing all shipment routes handlers */
export const controller = new ShipmentController();

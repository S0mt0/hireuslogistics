import mongoose, { PipelineStage, Types } from "mongoose";

import { IShipment, IShipmentModel } from "../interface";
import { Shipment } from "../model";

import {
  allowedShipmentStati,
  selectivelyUpdateShipment,
  sendError,
} from "../../../../library";
import { CustomGenericDocument } from "../../../../types";

import { ReviewService, reviewService } from "../../../review/database";

import { ReportService, reportService } from "../../../report/database";

import { ICancellationReasonModel } from "../../../cancel-shipment/database/interface";
import { CancellationReason } from "../../../cancel-shipment/database/model";

import { Rider } from "../../../rider/database/model";
import { IRider, IRiderModel } from "../../../rider/database/interface";
import { ICompany } from "../../../company/database";

import { IUser } from "../../../users/database";

/** Shipment Service Class. */
export class ShipmentService {
  public db = "Shipment";
  protected shipmentModel: IShipmentModel;
  protected riderModel: IRiderModel;
  public reportService: ReportService;
  public reviewService: ReviewService;
  public cReasonModel: ICancellationReasonModel;

  constructor() {
    this.shipmentModel = Shipment;
    this.riderModel = Rider;
    this.reportService = reportService;
    this.reviewService = reviewService;
    this.cReasonModel = CancellationReason;
  }

  /**
   * Creates a new shipment in the database
   * @returns Shipment Document */
  public async addShipment(data: any) {
    const shipmentExists = await this.shipmentModel.findOne({
      description: data.description,
      package_category: data.package_category,
      "receiver.name": data.receiver.name,  
      "sender.name": data.sender.name,
      "dropoff_location.latitude": data.dropoff_location.latitude,
      "pickup_location.latitude": data.pickup_location.latitude,
      "dropoff_location.longitude": data.dropoff_location.longitude,
      "pickup_location.longitude": data.pickup_location.longitude,
    });

    if (shipmentExists) sendError.duplicateRequestError("This Shipment has been created already.... try again.");

    const shipment = await this.shipmentModel.create(data);

    return shipment;
  }

  /** deletes a shipment in the database */
  public async deleteShipment({
    shipmentId,
    userId,
  }: {
    shipmentId: string;
    userId?: string;
  }) {
    const data = await this.shipmentModel
      .findOneAndDelete({
        createdBy: userId,
        _id: shipmentId,
        status: "pending",
      })
      .exec();

    if (!data)
      sendError.BadRequestError("Only pending shipments can be deleted");
  }

  /**
   * Finds a shipment in the database
   * @returns Shipment Document */
  public async findShipment({
    shipmentId,
    userId,
    query,
  }: {
    shipmentId: string;
    userId?: string;
    query?: Record<string, any>;
  }) {
    const queryObject: { [key: string]: any } = { _id: shipmentId };

    if (userId) {
      queryObject.createdBy = userId;
    }

    let result = this.shipmentModel.findOne(queryObject);

    if (query?.fields) {
      const fieldsList = query.fields.split(",").join(" ");
      result = result.select(fieldsList) as any;
    }

    const shipment = await result;

    if (!shipment) sendError.notfoundError("That shipment was not found!");

    return shipment;
  }

  public findActiveShipment = async ({
    shipmentId,
    userId,
  }: {
    shipmentId: string;
    userId?: string;
  }) => {
    const queryObject: { [key: string]: any } = {
      _id: new mongoose.Types.ObjectId(shipmentId),
    };

    if (userId) {
      queryObject.createdBy = new mongoose.Types.ObjectId(userId);
    }

    const pipeline: PipelineStage[] = [
      // Match shipments by shipmentId
      {
        $match: queryObject,
      },

      // Lookup user based on createdBy in shipment
      {
        $lookup: {
          from: "users",
          localField: "createdBy",
          foreignField: "_id",
          as: "user",
        },
      },
      // Unwind the user array (assuming createdBy is a single reference)
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },

      // Lookup rider based on rider field in shipment
      {
        $lookup: {
          from: "riders",
          localField: "rider",
          foreignField: "_id",
          as: "rider",
        },
      },
      { $unwind: { path: "$rider", preserveNullAndEmptyArrays: true } },
      // Lookup company based on company_id in rider
      {
        $lookup: {
          from: "companies",
          localField: "rider.company_id", // Assuming company_id is the field in rider
          foreignField: "company_id", // Assuming company_id is the field in company
          as: "company",
        },
      },
      { $unwind: { path: "$company", preserveNullAndEmptyArrays: true } },

      // Project to shape the output object
      {
        $project: {
          shipment: {
            _id: "$_id",
            tracking_number: "$tracking_number",
            package_category: "$package_category",
            sender: "$sender",
            receiver: "$receiver",
            other_category: "$other_category",
            description: "$description",
            payment: "$payment",
            status: "$status",
            acceptedAt: "$acceptedAt",
            deliveredAt: "$deliveredAt",
            cancelledAt: "$cancelledAt",
            estimatedDeliveryTime: "$estimatedDeliveryTime",
            estimatedDeliveryDuration: "$estimatedDeliveryDuration",
            travelTimeMetadata: "$travelTimeMetadata",
            currency: "$currency",
            reviewed: "$reviewed",
            shipment_cost: "$shipment_cost",
            isCommissionPaid: "$isCommissionPaid",
            pickup_location: "$pickup_location",
            dropoff_location: "$dropoff_location",

            // Properly nesting rider inside shipment
            rider: {
              $cond: {
                if: { $eq: ["$rider", null] }, // Check if rider is null
                then: null,
                else: {
                  _id: "$rider._id",
                  first_name: "$rider.first_name",
                  last_name: "$rider.last_name",
                  email: "$rider.email",
                  phone: "$rider.phone",
                  plate_number: "$rider.plate_number",
                  bike_brand: "$rider.bike_brand",
                  address: {
                    latitude: "$rider.address.latitude",
                    longitude: "$rider.address.longitude",
                  },
                },
              },
            },
          },

          user: {
            first_name: "$user.first_name",
            last_name: "$user.last_name",
            email: "$user.email",
          },

          // Keeping separate rider field if needed
          rider: {
            $cond: {
              if: { $eq: ["$rider", null] }, // Check if rider is null
              then: null,
              else: {
                first_name: "$rider.first_name",
                last_name: "$rider.last_name",
                email: "$rider.email",
                rider_id: "$rider.rider_id",
                fullName: {
                  $concat: ["$rider.first_name", " ", "$rider.last_name"],
                },
              },
            },
          },

          company: {
            $cond: {
              if: { $eq: ["$company", null] }, // Check if company is null
              then: null,
              else: {
                company_name: "$company.company_name",
                company_id: "$company.company_id",
                email: "$company.contact.email",
                phone: "$company.contact.phone",
              },
            },
          },
        },
      },
    ];
    // Execute the aggregation
    const result = await this.shipmentModel.aggregate(pipeline);

    if (result.length) {
      if (!result[0]["rider"]) {
        sendError.BadRequestError(
          "Oops! It seems like no rider has accepted this shipment yet, try again later."
        );
      } else {
        return result[0];
      }
    } else {
      sendError.notfoundError("That shipment was not found in our records");
    }
  };

  /** Finds all shipment with support for sorting, filtering, and field selection */
  public async findAllShipment(
    createdBy?: string,
    query?: Record<string, any>
  ) {
    const { sort, fields, status } = query;

    if (query?.page < 1 || query?.limit < 1)
      sendError.BadRequestError(
        "'limit' or 'page' query params must be positive numbers"
      );

    let result = this.shipmentModel.find();

    // filtering
    if (createdBy) {
      result = result.where("createdBy").equals(createdBy);
    }

    if (status && allowedShipmentStati.includes(status.toLowerCase())) {
      result = result.where("status").equals(status.toLowerCase());
    }

    // sorting
    if (sort) {
      const sortList = sort.split(",").join(" ");
      result = result.sort(sortList);
    } else {
      result = result.sort("-createdAt"); // By default, shipments will be sorted by time of creation in descending order
    }

    // fields selection
    if (fields) {
      const fieldsList = fields.split(",").join(" ");
      result = result.select(fieldsList) as any;
    }

    // pagination
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    result = result.skip(skip).limit(limit); // By default, only the first page of 10 documents will be returned

    const shipments = await result;
    const totalDocsInDB = await Shipment.countDocuments({ createdBy });

    return { totalDocsInDB, shipments };
  }

  /** Updates a shipment */
  public async editShipment({
    data,
    shipmentId,
    userId,
  }: {
    shipmentId: string;
    data: any;
    userId?: string;
  }) {
    const shipment = await this.shipmentModel.findOne({
      _id: shipmentId,
      createdBy: userId,
    });

    if (!shipment) sendError.notfoundError("That shipment was not found.");

    if (shipment.status !== "pending")
      sendError.BadRequestError(
        "Sorry, you can only update a pending shipment."
      );

    const updated_shipment = await selectivelyUpdateShipment(shipment, data);

    return updated_shipment;
  }
  /** Adds a reason for cancelling shipment */
  public async addReasons(data: any) {
    const reasonExists = await this.cReasonModel.findOne(data);
    if (reasonExists) sendError.duplicateRequestError();

    return await this.cReasonModel.create(data);
  }

  public async findShipmentByTracking(trackingNumber: string) {
    // Check if tracking number is provided
    if (!trackingNumber)
      sendError.BadRequestError("Tracking number is required");

    try {
      // Query the database to find the shipment by tracking number
      const shipment = await Shipment.findOne({
        tracking_number: trackingNumber,
      });

      // If the shipment is not found, throw an error
      if (!shipment)
        sendError.notfoundError(
          "Shipment not found with the provided tracking number"
        );

      // Return the found shipment
      return shipment;
    } catch (error) {
      // Handle any unexpected errors
      return sendError.serverError(
        "Something went wrong while fetching the shipment"
      );
    }
  }
  public async findAShipment(shipmentId: string) {
    const shipment = await this.shipmentModel.findOne({
      _id: new Types.ObjectId(shipmentId),
    });
    if (!shipment) {
      return sendError.notfoundError(
        "This shipment was not found in our records"
      );
    }
    return shipment;
  }
}

/** Instance of the ShipmentService class used to handle shipment-related database queries */
export const shipmentService = new ShipmentService();

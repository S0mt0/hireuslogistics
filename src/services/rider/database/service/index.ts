import { isEmail } from "validator";

import { CompanyAccount, ICompanyModel } from "../../../company/database";
import {
  allowedShipmentStati,
  calculateEstimatedDeliveryTime,
  getMultiPointsTravelTimes,
  sendError,
  validateObjectId,
} from "../../../../library";
import { IRider, IRiderModel } from "../interface";
import { Rider } from "../model";

import { Report } from "../../../report/database/model";
import { IReportModel } from "../../../report/database/interface";
import { Shipment } from "../../../shipment/database/model";
import { IShipmentModel } from "../../../shipment/database/interface";
import { ObjectId, PipelineStage } from "mongoose";

/** Rider service class. */
export class RiderService {
  public db = "Rider";

  private riderModel: IRiderModel;
  private companyModel: ICompanyModel;
  private reportModel: IReportModel;
  public shipmentModel: IShipmentModel;

  constructor() {
    this.riderModel = Rider;
    this.companyModel = CompanyAccount;
    this.reportModel = Report;
    this.shipmentModel = Shipment;
  }

  /** Creates and returns a new rider document */
  public async createAccount(data: any, companyId?: string) {
    // step 1: check for duplicate account
    const accountExists = await this.riderModel.findOne({
      email: data?.email,
    });

    if (accountExists)
      sendError.duplicateRequestError(
        "Email already in use. Please log in, or try again."
      );

    const company = await this.companyModel.findById(companyId);

    // step 2: create a new rider
    const rider = await this.riderModel.create({
      ...data,
      company: companyId,
      company_id: company.company_id,
      password: data.plate_number,
    });

    return rider;
  }

  /** Authenticates rider email */
  public async authenticateEmail(data: any) {
    const foundRider = await this.findByEmail(data?.email);

    if (data?.verification_code.toString() !== data?.code.toString())
      sendError.BadRequestError("Oops! That code was not a match, try again.");

    foundRider.verified_email = true;
    await foundRider.save();

    return foundRider;
  }

  /**
   * @note Authentication is the process of *verifying* the **identity** of the client making a request to the server. This `function` therefore is for validating the provided `data` against the database.
   * @param data *{ email, password }*
   * @returns Rider Document */
  public async authenticate({
    login,
    password,
  }: {
    login: string;
    password: string;
  }) {
    let query: Record<string, any> = {};
    let message = "Invalid credentials";

    if (isEmail(login)) {
      query.email = login;
      message = "Invalid email or password";
    } else {
      query.rider_id = login;
      message = "Invalid Rider ID or password";
    }

    const foundRider = await this.riderModel.findOne(query);

    if (!foundRider) sendError.unauthorizationError(message);

    const passwordIsValid = await foundRider.verifyPassword(password);

    if (!passwordIsValid) sendError.unauthorizationError(message);

    return foundRider;
  }

  /** Finds a rider OR account by their email address */
  public async findByEmail(email: string) {
    const foundRider = await this.riderModel.findOne({ email });

    if (!foundRider)
      sendError.notfoundError(
        "Sorry, we could not find this rider in our database."
      );

    return foundRider;
  }

  /** Adds a rider's report */
  public async addReport(data: any) {
    const reportExists = await this.reportModel.findOne(data);
    if (reportExists) sendError.duplicateRequestError();

    return await this.reportModel.create(data);
  }

  /** Finds a rider OR account by their id */
  public async findByRiderId(id: string) {
    return await this.riderModel.findById(id);
  }

  /** Verifies code for request to reset forgotten password
   * @returns access token */
  public async verifyPasswordResetCode(data: any) {
    const foundRider = await this.findByEmail(data.email);

    if (data.password_reset_code.toString() !== data.code.toString())
      sendError.BadRequestError("Oops! That code was not a match, try again.");

    if (Date.now() > data.expiresAt)
      sendError.BadRequestError("Sorry, that code expired. Try again.");

    return foundRider.createAccessToken();
  }

  /** Updates rider password
   * @returns Rider Document
   */
  public resetPassword = async (data: any) => {
    const foundRider = await this.riderModel.findById(data.userId);

    if (!foundRider)
      sendError.notfoundError(
        "Sorry, we could not find this rider in our database"
      );

    foundRider.password = data.new_password;
    await foundRider.save();

    return foundRider;
  };

  /** Updates rider password
   * @returns Rider Document */
  public updatePassword = async (riderId: string, data: any) => {
    const foundRider = await this.riderModel.findById(riderId);

    if (!foundRider)
      sendError.notfoundError("We could not find that rider in our database");

    const oldPasswordIsValid = await foundRider.verifyPassword(
      data.old_password
    );

    if (!oldPasswordIsValid)
      sendError.BadRequestError("Current password is incorrect");

    foundRider.password = data.new_password;
    await foundRider.save();

    return foundRider;
  };

  /** Updates rider address
   * @returns Rider Document */
  public updateAddress = async (riderId: string, data: any) => {
    const foundRider = await this.riderModel.findById(riderId);

    if (!foundRider)
      sendError.notfoundError("We could not find that rider in our database");

    foundRider.address = data;
    foundRider.defaultAddress = false;

    await foundRider.save();

    return foundRider;
  };

  /** Updates rider profile
   * @returns Rider Document
   */
  public updateRider = async (riderId: string, data: Partial<IRider>) => {
    const updated_rider = await this.riderModel.findByIdAndUpdate(
      riderId,
      data,
      {
        runValidators: true,
        new: true,
      }
    );

    return updated_rider;
  };

  /** Finds all shipment close to a rider
   * @returns Shipment Documents
   */
  public getShipmentsWithin = async ({
    query,
    riderId,
  }: {
    query?: { [key: string]: any };
    riderId: string;
  }) => {
    const rider = await this.findByRiderId(riderId);
    if (!rider)
      sendError.notfoundError("That rider was not found in our records.");

    if (rider.status === "suspended")
      sendError.unauthorizationError(
        "Your account has been suspended👊🚫! Please contact the admin."
      );

    if (!rider.address || !Object.values(rider.address).length)
      sendError.BadRequestError(
        "Hey champ, you have to update your address in order to see shipments closest to you."
      );

    let radiusInMeters = 5000; // 5km radius
    let coordinates = rider.address.location.coordinates;

    const { radius, lng, lat } = query;

    if (radius) {
      radius.trim();

      if (isNaN(radius)) sendError.BadRequestError("`radius` must be a number");

      radiusInMeters = parseInt(radius);
    }

    if (lng && lat) {
      lng.trim();
      lat.trim();

      if (isNaN(parseFloat(lat) || parseFloat(lng)))
        sendError.BadRequestError("`lng` or `lat` must be a number");

      coordinates = [parseFloat(lng), parseFloat(lat)];
    }

    // pagination
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    // Aggregate pipeline
    const pipeline: PipelineStage[] = [
      {
        $geoNear: {
          near: {
            type: "Point",
            coordinates,
          },
          distanceField: "distanceInMeters", // Distance in meters,
          maxDistance: radiusInMeters,
          spherical: true,
          key: "pickup_location.location", // Specify the index to use
        },
      },
      {
        $addFields: {
          distanceAway: {
            kilometers: { $divide: ["$distanceInMeters", 1000] }, // Distance in kilometers
            meters: "$distanceInMeters", // Distance in meters
          },
        },
      },
      { $match: { status: "pending" } },
      { $skip: skip },
      { $limit: limit },
      {
        $project: {
          _id: 1,
          distanceAway: 1,
          tracking_number: 1,
          package_category: 1,
          other_category: 1,
          description: 1,
          payment: 1,
          status: 1,
          currency: 1,
          shipment_cost: 1,
          commission: 1,
          pickup_location: 1,
          dropoff_location: 1,
        },
      },
    ];

    // Execute the aggregation
    const shipments = await this.shipmentModel.aggregate(pipeline);

    return { shipments, page };
  };

  public acceptShipment = async ({
    riderId,
    shipmentId,
  }: {
    shipmentId: string;
    riderId: string;
  }) => {
    const rider = await this.findByRiderId(riderId);
    if (!rider)
      sendError.notfoundError("That rider was not found in our records.");

    if (rider.status === "suspended")
      sendError.unauthorizationError(
        "Your account has been suspended👊🚫! Please contact the admin."
      );

    if (!rider.address || !Object.values(rider.address).length)
      sendError.BadRequestError(
        "Hey champ, you have to update your address in order to see shipments closest to you."
      );

    // if (!rider.verified_kyc)
    //   sendError.BadRequestError(
    //     "Hey there, kindly complete your KYC verification."
    //   );

    if (rider.presence === "offline")
      sendError.BadRequestError(
        "Hey champ, kindly set your presence to 'online'."
      );

    if (rider.engaged)
      sendError.BadRequestError("You are currently engaged with a shipment.");

    const shipment = await this.shipmentModel.findById(shipmentId);
    if (!shipment)
      sendError.notfoundError("That shipment was not found in our records.");

    if (shipment.status !== "pending")
      sendError.BadRequestError(
        "Sorry, this shipment is no longer available. Try again."
      );

    const data = {
      riderLocation: {
        lat: rider.address.latitude,
        lng: rider.address.longitude,
      },

      pickupLocation: {
        lat: shipment.pickup_location.latitude,
        lng: shipment.pickup_location.longitude,
      },

      dropoffLocation: {
        lat: shipment.dropoff_location.latitude,
        lng: shipment.dropoff_location.longitude,
      },
    };

    const acceptedAt = new Date(Date.now());
    const travelTimes = await getMultiPointsTravelTimes(data);
    const estimatedDeliveryTime = calculateEstimatedDeliveryTime(
      acceptedAt,
      travelTimes.totalDuration.value
    );

    shipment.status = "accepted";
    shipment.acceptedAt = acceptedAt;
    shipment.rider = riderId as unknown as ObjectId;
    shipment.estimatedDeliveryDuration = travelTimes.totalDuration.text;
    shipment.estimatedDeliveryTime = estimatedDeliveryTime;
    shipment.travelTimeMetadata = travelTimes;

    rider.engaged = true;

    await shipment.save();
    await rider.save();

    return { shipment, rider };
  };

  public updateStatus = async ({
    riderId,
    shipmentId,
    data,
  }: {
    riderId: string;
    shipmentId: string;
    data: { status: "ongoing" | "delivered" };
  }) => {
    const rider = await this.findByRiderId(riderId);
    if (!rider)
      sendError.notfoundError("That rider was not found in our records.");

    if (rider.status === "suspended")
      sendError.unauthorizationError(
        "Your account has been suspended👊🚫! Please contact the admin."
      );

    if (!rider.address || !Object.values(rider.address).length)
      sendError.BadRequestError(
        "Hey champ, you have to update your address in order to see shipments closest to you."
      );

    // if (!rider.verified_kyc)
    //   sendError.BadRequestError(
    //     "Hey there, kindly complete your KYC verification."
    //   );

    if (rider.presence === "offline")
      sendError.BadRequestError(
        "Hey champ, kindly set your presence to 'online'."
      );

    const shipment = await this.shipmentModel.findOne({
      _id: shipmentId,
      rider: riderId,
    });

    if (!shipment)
      sendError.notfoundError(
        "Sorry we did not find this shipment in our records."
      );

    if (shipment.status !== "accepted" && shipment.status !== "ongoing")
      sendError.BadRequestError(
        "Sorry, you can only update an ongoing or recently accepted shipment."
      );

    shipment.status = data.status;
    await shipment.save();

    return shipment;
  };

  public getAllHistory = async ({
    query,
    riderId,
  }: {
    query?: { [key: string]: any };
    riderId: string;
  }) => {
    const { sort, fields, status } = query;

    if (query?.page < 1 || query?.limit < 1)
      sendError.BadRequestError(
        "'limit' or 'page' query params must be positive integers"
      );

    const queryObject: { [key: string]: any } = { rider: riderId };

    if (status && allowedShipmentStati.includes(status.toLowerCase())) {
      queryObject.status = status;
    }

    let result = this.shipmentModel.find(queryObject);

    // sorting
    if (sort) {
      const sortList = sort.split(",").join(" ");
      result = result.sort(sortList);
    } else {
      result = result.sort("createdAt"); // By default, shipments will be sorted by time of creation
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

    return shipments;

    // Define pipeline stages
    // const pipeline: PipelineStage[] = [
    //   { $match: { rider: riderId } },
    //   {
    //     $facet: {
    //       metadata: [
    //         {
    //           $group: {
    //             _id: null,
    //             totalShipments: { $sum: 1 },
    //             totalCompletedShipments: {
    //               $sum: {
    //                 $cond: [{ $eq: ["$status", "delivered"] }, 1, 0],
    //               },
    //             },
    //             totalCancelledShipments: {
    //               $sum: {
    //                 $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0],
    //               },
    //             },
    //             totalUnpaidCommissions: {
    //               $sum: {
    //                 $cond: [
    //                   {
    //                     $and: [
    //                       { $eq: ["$status", "delivered"] },
    //                       { $eq: ["$isCommissionPaid", false] },
    //                     ],
    //                   },
    //                   "$commission",
    //                   0,
    //                 ],
    //               },
    //             },
    //             totalPaidCommissions: {
    //               $sum: {
    //                 $cond: [
    //                   {
    //                     $and: [
    //                       { $eq: ["$status", "delivered"] },
    //                       { $eq: ["$isCommissionPaid", true] },
    //                     ],
    //                   },
    //                   "$commission",
    //                   0,
    //                 ],
    //               },
    //             },
    //           },
    //         },
    //         {
    //           $project: {
    //             _id: 0,
    //             completionRate: {
    //               $cond: [
    //                 { $eq: ["$totalShipments", 0] },
    //                 0,
    //                 {
    //                   $multiply: [
    //                     {
    //                       $divide: [
    //                         "$totalCompletedShipments",
    //                         "$totalShipments",
    //                       ],
    //                     },
    //                     100,
    //                   ],
    //                 },
    //               ],
    //             },
    //             totalCompletedShipments: "$totalCompletedShipments",
    //             totalCancelledShipments: "$totalCancelledShipments",
    //             totalUnpaidCommissions: "$totalUnpaidCommissions",
    //             totalCommissionPaid: "$totalPaidCommissions",
    //           },
    //         },
    //       ],
    //       shipments: [
    //         { $skip: skip },
    //         { $limit: limit },
    //         {
    //           $project: {
    //             _id: 1,
    //             tracking_number: 1,
    //             package_category: 1,
    //             other_category: 1,
    //             description: 1,
    //             payment: 1,
    //             status: 1,
    //             currency: 1,
    //             shipment_cost: 1,
    //             commission: 1,
    //             isCommissionPaid: 1,
    //           },
    //         },
    //       ],
    //     },
    //   },
    //   {
    //     $project: {
    //       metadata: { $arrayElemAt: ["$metadata", 0] },
    //       shipments: 1,
    //     },
    //   },
    // ];

    // const result = await this.shipmentModel.aggregate(pipeline);

    // // Return the shipments and metadata
    // return result.length > 0 ? result[0] : { metadata: {}, shipments: [] };
  };

  public getSingleHistory = async ({
    riderId,
    shipmentId,
  }: {
    riderId: string;
    shipmentId: string;
  }) => {
    const shipment = await this.shipmentModel
      .findOne({ rider: riderId, _id: shipmentId })
      .select("-createdBy -_id");

    if (!shipment)
      sendError.notfoundError("We did not find that shipment in our records.");

    return shipment;
  };

  public lookupRider = async (userId: string) => {
    const pipeline: PipelineStage[] = [
      // Match the rider
      {
        $match: {
          _id: userId,
        },
      },

      // Lookup shipments associated with the rider
      {
        $lookup: {
          from: "shipments",
          localField: "_id",
          foreignField: "rider",
          as: "shipments",
        },
      },

      // Unwind shipments to calculate fields individually
      {
        $unwind: {
          path: "$shipments",
          preserveNullAndEmptyArrays: true,
        },
      },

      // Add calculated fields to each shipment
      {
        $addFields: {
          "shipments.completed": { $eq: ["$shipments.status", "delivered"] },
          "shipments.pending": { $eq: ["$shipments.status", "pending"] },
          "shipments.cancelled": { $eq: ["$shipments.status", "cancelled"] },
          "shipments.grossIncome": {
            $cond: {
              if: { $eq: ["$shipments.status", "delivered"] },
              then: "$shipments.shipment_cost",
              else: 0,
            },
          },
          "shipments.netIncome": {
            $cond: {
              if: { $eq: ["$shipments.status", "delivered"] },
              then: {
                $subtract: [
                  "$shipments.shipment_cost",
                  "$shipments.commission",
                ],
              },
              else: 0,
            },
          },
          "shipments.unpaidCommission": {
            $cond: {
              if: {
                $and: [
                  { $eq: ["$shipments.status", "delivered"] },
                  { $eq: ["$shipments.isCommissionPaid", false] },
                ],
              },
              then: "$shipments.commission",
              else: 0,
            },
          },
          "shipments.paidCommission": {
            $cond: {
              if: {
                $and: [
                  { $eq: ["$shipments.status", "delivered"] },
                  { $eq: ["$shipments.isCommissionPaid", true] },
                ],
              },
              then: "$shipments.commission",
              else: 0,
            },
          },
          "shipments.unpaidDeliveredCount": {
            $cond: {
              if: {
                $and: [
                  { $eq: ["$shipments.status", "delivered"] },
                  { $eq: ["$shipments.isCommissionPaid", false] },
                ],
              },
              then: 1,
              else: 0,
            },
          },
          "shipments.total": 1, // Track total shipments for success rate
        },
      },

      // Group to calculate aggregate totals
      {
        $group: {
          _id: "$_id",
          shipments: { $push: "$shipments" }, // Keep all shipment details
          totalCompletedShipments: {
            $sum: { $cond: ["$shipments.completed", 1, 0] },
          },
          totalPendingShipments: {
            $sum: { $cond: ["$shipments.pending", 1, 0] },
          },
          totalCancelledShipments: {
            $sum: { $cond: ["$shipments.cancelled", 1, 0] },
          },
          totalGrossIncome: { $sum: "$shipments.grossIncome" },
          totalNetIncome: { $sum: "$shipments.netIncome" },
          totalUnpaidCommissions: { $sum: "$shipments.unpaidCommission" },
          totalPaidCommissions: { $sum: "$shipments.paidCommission" },
          totalUnpaidDeliveredShipments: {
            $sum: "$shipments.unpaidDeliveredCount",
          },
          totalShipments: { $sum: "$shipments.total" }, // Track total shipments
        },
      },

      // Calculate delivery success rate
      {
        $addFields: {
          deliverySuccessRate: {
            $cond: {
              if: { $eq: ["$totalShipments", 0] }, // Avoid division by zero
              then: 0,
              else: {
                $multiply: [
                  {
                    $divide: ["$totalCompletedShipments", "$totalShipments"],
                  },
                  100,
                ],
              },
            },
          },
        },
      },

      // Lookup reviews for each shipment
      {
        $lookup: {
          from: "reviews",
          let: { shipmentIds: "$shipments._id" },
          pipeline: [
            {
              $match: {
                $expr: { $in: ["$shipmentId", "$$shipmentIds"] },
              },
            },
            // Lookup users for each review's reviewedBy
            {
              $lookup: {
                from: "users",
                localField: "reviewedBy",
                foreignField: "_id",
                as: "reviewer",
              },
            },
            {
              $unwind: { path: "$reviewer", preserveNullAndEmptyArrays: true },
            },
            {
              $addFields: {
                reviewerDetails: {
                  first_name: "$reviewer.first_name",
                  last_name: "$reviewer.last_name",
                  email: "$reviewer.email",
                },
              },
            },
            { $project: { reviewer: 0 } }, // Exclude reviewer array
          ],
          as: "reviews",
        },
      },

      // Lookup reports related to the rider
      {
        $lookup: {
          from: "reports",
          let: { riderId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$riderId", "$$riderId"] },
              },
            },
            // Lookup users for each report's reportedBy
            {
              $lookup: {
                from: "users",
                localField: "reportedBy",
                foreignField: "_id",
                as: "reporter",
              },
            },
            {
              $unwind: { path: "$reporter", preserveNullAndEmptyArrays: true },
            },
            {
              $addFields: {
                reporterDetails: {
                  first_name: "$reporter.first_name",
                  last_name: "$reporter.last_name",
                  email: "$reporter.email",
                },
              },
            },
            { $project: { reporter: 0 } }, // Exclude reporter array
          ],
          as: "reports",
        },
      },

      // Project final structure
      {
        $project: {
          _id: 0,
          rider: {
            first_name: "$first_name",
            last_name: "$last_name",
            email: "$email",
            rider_id: "$rider_id",
          },
          shipments: {
            totalCompleted: "$totalCompletedShipments",
            totalPending: "$totalPendingShipments",
            totalCancelled: "$totalCancelledShipments",
            totalGrossIncome: "$totalGrossIncome",
            totalNetIncome: "$totalNetIncome",
            totalOutstandingCommissions: "$totalUnpaidCommissions",
            totalPaidCommissions: "$totalPaidCommissions",
            totalShipmentsWithOutstandingCommissions:
              "$totalUnpaidDeliveredShipments",
            deliverySuccessRate: "$deliverySuccessRate",
            // details: "$shipments",
          },
          reviews: {
            $map: {
              input: "$reviews",
              as: "review",
              in: {
                rating: "$$review.rating",
                description: "$$review.description",
                reviewedBy: "$$review.reviewerDetails",
                // Include other review fields as necessary
              },
            },
          },
          reports: {
            $map: {
              input: "$reports",
              as: "report",
              in: {
                message: "$$report.message",
                reportedBy: "$$report.reporterDetails",
                // Include other report fields as necessary
              },
            },
          },
        },
      },
    ];

    // Execute the aggregation
    const result = await this.riderModel.aggregate(pipeline);
    return result.length > 0 ? result[0] : null;
  };
}

/**
 * Instance of the RiderService class used to handle rider-related database queries
 * @instance {RiderService}
 */
export const riderService = new RiderService();

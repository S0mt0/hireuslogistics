import mongoose, {
  PipelineStage,
  StringExpressionOperatorReturningNumber,
  Types,
} from "mongoose";
import { isEmail } from "validator";

import { CompanyAccount, ICompanyModel } from "../../../company/database";
import {
  allowedShipmentStati,
  calculateEstimatedDeliveryTime,
  getMultiPointsTravelTimes,
  reject,
  sendError,
} from "../../../../library";
import { IRider, IRiderModel } from "../interface";
import { Rider } from "../model";

import { Report } from "../../../report/database/model";
import { Review } from "../../../review/database/model";
import { IReportModel } from "../../../report/database/interface";
import { Shipment } from "../../../shipment/database/model";
import { IShipmentModel } from "../../../shipment/database/interface";
import { CustomGenericDocument } from "../../../../types";
import { RIDER_SHIPMENT_PROXIMITY, USER_PROXIMITY } from "../../../../config";
import { IUser } from "services/users/database/interface";
import { Transaction } from "../../../../models/transactions";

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
  public async createAccount(data: any, company?: any) {
    // step 1: check for duplicate account
    const accountExists = await this.riderModel.findOne({
      email: data?.email,
    });

    if (accountExists)
      sendError.duplicateRequestError(
        "Email already in use. Please log in, or try again."
      );

    // step 2: create a new rider
    const rider = await this.riderModel.create({
      ...data,
      company: company?._id,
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
    const foundRider = await this.riderModel.findById(data?.userId);
    if (!foundRider) reject();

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

  /** Finds all shipment close to a rider
   * @returns Shipment Documents
   */
  public getShipmentsWithin = async ({
    query,
    rider,
  }: {
    query?: { [key: string]: any };
    rider: CustomGenericDocument<IRider>;
  }) => {
    if (rider.status === "suspended")
      sendError.unauthorizationError(
        "Your account has been suspended👊🚫! Please contact the admin."
      );

    if (!rider.address || !Object.values(rider.address).length)
      sendError.BadRequestError(
        "Hey champ, you have to update your address in order to see shipments closest to you."
      );

    if (rider.presence === "offline")
      sendError.BadRequestError(
        "Hey champ, kindly set your presence to 'online'."
      );

    let radiusInMeters = RIDER_SHIPMENT_PROXIMITY; // 5km radius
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
          estimatedTime: {
            minutes: { $divide: ["$distanceInMeters", 1000 / 60] },
          },
          // totalDocsInDB: {
          //   $countDocuments: "$",
          // },
        },
      },
      { $match: { status: "pending", deliveryType: "standard" } },
      { $skip: skip },
      { $limit: limit },
      {
        $project: {
          _id: 1,
          distanceAway: 1,
          estimatedTime: 1,
          tracking_number: 1,
          package_category: 1,
          other_category: 1,
          description: 1,
          payment: 1,
          status: 1,
          currency: 1,
          shipment_cost: 1,
          commission: 1,
          deliveryType: 1,
          sender: { name: 1 },
          receiver: { name: 1 },
          pickup_location: {
            longitude: 1,
            latitude: 1,
            address_text: 1,
            country: 1,
            state: 1,
          },
          dropoff_location: {
            longitude: 1,
            latitude: 1,
            address_text: 1,
            country: 1,
            state: 1,
          },
        },
      },
    ];

    // Execute the aggregation
    const shipments = await this.shipmentModel.aggregate(pipeline);

    return { shipments, page };
  };

  /**
   * Finds nearby riders based on user location or fallback to query coordinates
   * @param query User query parameters (with lat, lng, radius)
   * @param user User details (including address)
   * @returns Nearby riders
   */
  public async getNearbyRiders({
    query,
    user,
  }: {
    query?: { [key: string]: any };
    user: CustomGenericDocument<IUser>; // The user making the request
  }) {
    let defaultCoordinates: [number, number] | null = null;

    if (
      !user ||
      !Array.isArray(user.addresses) ||
      user.addresses.length === 0
    ) {
      defaultCoordinates = null;
    } else {
      // Extract coordinates from the user's address if available

      const userCoordinates = user.addresses
        .filter(
          (val) => val.latitude !== undefined && val.longitude !== undefined
        )
        .map((val) => ({
          latitude: val.latitude,
          longitude: val.longitude,
        }));

      // Use the user's last address as the default if available

      if (userCoordinates.length > 0) {
        const { latitude, longitude } =
          userCoordinates[userCoordinates.length - 1];
        defaultCoordinates = [longitude, latitude];
      }
    }

    // Validate the query coordinates
    const { radius, lng, lat } = query || {};
    let coordinates: [number, number] = defaultCoordinates;

    // Override coordinates if valid lat/lng are provided in the query
    if (lng && lat) {
      if (isNaN(parseFloat(lat)) || isNaN(parseFloat(lng))) {
        sendError.BadRequestError("`lat` or `lng` must be valid numbers");
      } else {
        coordinates = [parseFloat(lng.trim()), parseFloat(lat.trim())];
      }
    } else if (!defaultCoordinates) {
      // If no user address and no query coordinates, throw an error
      sendError.BadRequestError(
        "No valid location provided to find nearby riders."
      );
    }

    // Set the search radius in meters
    let radiusInMeters = USER_PROXIMITY; // Default 5km
    if (radius) {
      if (isNaN(radius)) {
        sendError.BadRequestError("`radius` must be a number");
      } else {
        radiusInMeters = parseInt(radius.trim(), 10);
      }
    }

    // Pagination logic
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    // MongoDB aggregation pipeline to find nearby riders
    const pipeline: PipelineStage[] = [
      {
        $geoNear: {
          near: {
            type: "Point",
            coordinates,
          },
          distanceField: "distanceInMeters",
          maxDistance: radiusInMeters,
          spherical: true,
          key: "address.location", // Ensure riders have `address.location`
        },
      },
      {
        $addFields: {
          fullName: { $concat: ["$first_name", " ", "$last_name"] }, // Compute fullName dynamically
          distanceAway: {
            kilometers: { $divide: ["$distanceInMeters", 1000] },
            meters: "$distanceInMeters",
          },
          estimatedTime: {
            minutes: { $divide: ["$distanceInMeters", 1000 / 60] },
          },
        },
      },
      {
        $match: { status: "active", presence: "online" }, // Filter active and online riders
      },
      { $skip: skip },
      { $limit: limit },
      {
        $project: {
          _id: 1,
          fullName: 1,
          email: 1,
          status: 1,
          presence: "online",
          distanceAway: 1,
          estimatedTime: 1,
          location: 1,
        },
      },
    ];

    // Execute the aggregation pipeline to find nearby riders
    const riders = await Rider.aggregate(pipeline);

    return { riders, page };
  }

  public acceptShipment = async ({
    rider,
    shipmentId,
  }: {
    shipmentId: string;
    rider: CustomGenericDocument<IRider>;
  }) => {
    if (rider.status === "suspended")
      sendError.unauthorizationError(
        "Your account has been suspended👊🚫! Please contact the admin."
      );

    if (!rider.address || !Object.values(rider.address).length)
      sendError.BadRequestError(
        "Hey champ, you have to update your address in order to accept any shipments."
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
      sendError.notfoundError("We did not find that shipment in our records.");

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
    shipment.rider = rider._id;
    shipment.estimatedDeliveryDuration = travelTimes.totalDuration.text;
    shipment.estimatedDeliveryTime = estimatedDeliveryTime;
    shipment.travelTimeMetadata = travelTimes;

    await shipment.save();

    return shipment;
  };

  public updateStatus = async ({
    rider,
    shipmentId,
    data,
  }: {
    rider: CustomGenericDocument<IRider>;
    shipmentId: string;
    data: { status: "ongoing" | "delivered" };
  }) => {
    if (rider.status === "suspended")
      sendError.unauthorizationError(
        "Your account has been suspended👊🚫! Please contact the admin."
      );

    if (!rider.address || !Object.values(rider.address).length)
      sendError.BadRequestError(
        "Hey champ, kindly update your address to continue."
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
      rider: rider._id,
    });

    if (!shipment)
      sendError.notfoundError(
        "Sorry we did not find this shipment in our records."
      );

    if (!shipment.rider.equals(rider._id))
      sendError.unauthorizationError(
        `Sorry, but you did not accept this shipment - #${shipment.tracking_number}`
      );

    if (shipment.status !== "accepted" && shipment.status !== "ongoing")
      sendError.BadRequestError(
        "Sorry, you can only update an ongoing or recently accepted shipment."
      );

    if (data.status === "delivered") {
      shipment.deliveredAt = new Date(Date.now());
      rider.engaged = false;
      rider.outstanding_commision += shipment.commission;
      await rider.save();
    }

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

    const totalDocsInDB = await Shipment.countDocuments({ rider: riderId });

    return { totalDocsInDB, nbHits: shipments.length, page, shipments };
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

  public lookupRider = async (
    userId: Types.ObjectId,
    query?: Record<string, any>
  ) => {
    const { sort } = query;
    // pagination
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    let reportResult = Report.find({ riderId: userId });
    let reviewResult = Review.find({ riderId: userId });

    // sorting
    if (sort) {
      const sortList = sort.split(",").join(" ");
      reportResult = reportResult.sort(sortList);
      reviewResult = reviewResult.sort(sortList);
    } else {
      reportResult = reportResult.sort("-createdAt");
      reviewResult = reviewResult.sort("-createdAt");
    }

    reportResult = reportResult.skip(skip).limit(limit);
    reviewResult = reviewResult.skip(skip).limit(limit);

    const reports = await reportResult;
    const reviews = await reviewResult;

    const total_reviews = await Review.countDocuments({ riderId: userId });
    const total_reports = await Report.countDocuments({ riderId: userId });
    const total_delivered_shipments = await Shipment.countDocuments({
      rider: userId,
      status: "delivered",
    });

    const total_shipment_pending = await Shipment.countDocuments({
      rider: userId,
      status: "pending",
    });

    const total_shipment_canceled = await Shipment.countDocuments({
      rider: userId,
      status: "canceled",
    });

    const delivered_shipments = await Shipment.find({
      rider: userId,
      status: "delivered",
    })
      .skip(skip)
      .limit(limit)
      .sort("-createdAt");

    const pending_shipments = await Shipment.find({
      rider: userId,
      status: "pending",
    })
      .skip(skip)
      .limit(limit)
      .sort("-createdAt");

    const canceled_shipments = await Shipment.find({
      rider: userId,
      status: "canceled",
    })
      .skip(skip)
      .limit(limit)
      .sort("-createdAt");

    const summary = [
      {
        title: "Total Shipment Delivered",
        total: total_delivered_shipments,
        shipments: delivered_shipments,
      },
      {
        title: "Total Shipment Pending",
        total: total_shipment_pending,
        shipments: pending_shipments,
      },
      {
        title: "Total Shipment Cancelled",
        total: total_shipment_canceled,
        shipments: canceled_shipments,
      },
    ];

    return { summary, reports, reviews };
  };

  /**
   * Retrieves a list of riders with optional filters, search, sorting, and pagination.
   *
   * @param {Object} params - Query options like search, status, gender, location, etc.
   * @param {number} [params.query.page=1] - Page number.
   * @param {number} [params.query.limit=10] - Items per page.
   *
   * @returns {Promise<Object>} - List of riders and pagination info.
   */
  public getAllRiders = async ({
    query,
    user,
  }: {
    query?: { [key: string]: any };
    user: CustomGenericDocument<IUser>;
  }) => {
    const {
      radius,
      longitude,
      latitude,
      status,
      presence,
      gender,
      company_id,
      company_name,
      sort,
      order,
      fields,
    } = query || {};

    let coordinates: [number, number] | null = null;

    if (
      longitude &&
      latitude &&
      !isNaN(Number(latitude)) &&
      !isNaN(Number(longitude))
    ) {
      coordinates = [Number(longitude), Number(latitude)];
    } else if (user?.addresses?.length) {
      const lastAddress = user.addresses[user.addresses.length - 1];
      if (
        lastAddress.latitude !== undefined &&
        lastAddress.longitude !== undefined &&
        !isNaN(Number(lastAddress.latitude)) &&
        !isNaN(Number(lastAddress.longitude))
      ) {
        coordinates = [
          Number(lastAddress.longitude),
          Number(lastAddress.latitude),
        ];
      }
    }

    if (!coordinates)
      sendError.BadRequestError(
        "No valid location provided to find nearby riders."
      );

    let radiusInMeters = USER_PROXIMITY;
    if (radius && !isNaN(radius)) radiusInMeters = parseInt(radius.trim(), 10);

    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    const matchStage: Record<string, any> = {};
    if (status) matchStage.status = status;
    if (presence) matchStage.presence = presence;
    if (gender) matchStage.gender = gender;
    if (company_id) matchStage.company_id = company_id;
    if (company_name) matchStage.company_name = company_name;

    const sortStage: Record<string, any> = {
      [sort || "createdAt"]: sort ? (order === "desc" ? -1 : 1) : 1,
    };
    const projectStage: Record<string, number> = {
      _id: 1,
      fullName: 1,
      email: 1,
      status: 1,
      presence: 1,
      estimatedTime: 1,
      distanceAway: 1,
      location: 1,
    };
    if (fields) {
      fields.split(",").forEach((field: string) => (projectStage[field] = 1));
    }

    const pipeline: PipelineStage[] = [
      {
        $geoNear: {
          near: { type: "Point", coordinates },
          distanceField: "distanceInMeters",
          maxDistance: radiusInMeters,
          spherical: true,
          key: "address.location",
        },
      },
      {
        $addFields: {
          fullName: { $concat: ["$first_name", " ", "$last_name"] },
          distanceAway: {
            kilometers: { $divide: ["$distanceInMeters", 1000] },
            meters: "$distanceInMeters",
          },
          estimatedTime: {
            minutes: { $floor: { $divide: ["$distanceInMeters", 1000 / 60] } },
          },
        },
      },
      { $match: matchStage },
      { $sort: sortStage },
      { $skip: skip },
      { $limit: limit },
      { $project: projectStage },
    ];

    const riders = await Rider.aggregate(pipeline);
    return { riders, page };
  };

  public getCommissionHistory = async ({
    riderId,
    page = 1,
    limit = 10,
  }: {
    riderId: string;
    page?: number;
    limit?: number;
  }) => {
    if (!mongoose.Types.ObjectId.isValid(riderId)) {
      return sendError.notfoundError("Invalid rider ID");
    }

    // Fetch rider details
    const rider = await this.riderModel.findOne({ _id: riderId });
    if (!rider) {
      return sendError.notfoundError("Rider not found");
    }

    const skip = (page - 1) * limit;

    const [commissionHistory, total] = await Promise.all([
      Transaction.find({ customer_id: riderId, type: "rider-payment" })
        .skip(skip)
        .limit(limit),
      Transaction.countDocuments({
        customer_id: riderId,
        type: "rider-payment",
      }),
    ]);

    return {
      riderName: rider.fullName,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      commissionHistory,
    };
  };

  public getCommission = async ({
    rider,
  }: {
    rider: CustomGenericDocument<IRider>;
  }) => {
    const commission = rider.outstanding_commision;
    const deliveryCost = (commission * 100) / 20;
    return { totalDeliveryCost: deliveryCost, totalCommission: commission };
  };

  public getSingleCommissionHistory = async ({
    riderId,
    commissionId,
  }: {
    riderId: string;
    commissionId: string;
  }) => {
    if (!mongoose.Types.ObjectId.isValid(riderId)) {
      return sendError.notfoundError("Invalid rider ID");
    }

    // Fetch rider details
    const rider = await this.riderModel.findOne({ _id: riderId });
    if (!rider) {
      return sendError.notfoundError("Rider not found");
    }

    const commissionHistory = await Transaction.findOne({
      _id: commissionId,
      customer_id: riderId,
      type: "rider-payment",
    });

    return {
      riderName: rider.fullName,
      commissionHistory,
    };
  };

  /** Finds daily earning for a rider
   * @returns Shipment Documents
   */
  public getDailyEarning = async ({
    query,
    riderId,
  }: {
    query?: { [key: string]: any };
    riderId: string;
  }) => {
    const { date } = query;

    if (!mongoose.Types.ObjectId.isValid(riderId)) {
      return sendError.notfoundError("Invalid rider ID");
    }
    // Fetch rider details
    const rider = await this.riderModel.findOne({ _id: riderId });
    if (!rider) {
      return sendError.notfoundError("Rider not found");
    }

    if (!riderId || !date) {
      return sendError.BadRequestError("riderId and date are required.");
    }

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const pipeline: PipelineStage[] = [
      {
        $match: {
          rider: new mongoose.Types.ObjectId(riderId),
          status: "delivered",
          deliveredAt: { $gte: startOfDay, $lte: endOfDay },
        },
      },
      {
        $group: {
          _id: null,
          totalEarnings: { $sum: "$shipment_cost" }, // Sum all shipment costs
        },
      },
    ];

    const result = await Shipment.aggregate(pipeline);

    const totalEarnings = result.length > 0 ? result[0].totalEarnings : 0.0;

    return { totalEarnings };
  };
}

/**
 * Instance of the RiderService class used to handle rider-related database queries
 * @instance {RiderService}
 */
export const riderService = new RiderService();

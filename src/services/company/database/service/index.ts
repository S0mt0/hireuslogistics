import { CustomGenericDocument } from "types";
import mongoose, { PipelineStage, Types } from "mongoose";
import { Rider } from "../../../../services/rider/database";
import { sendError } from "../../../../library";
import { Report } from "../../../report/database/model";
import { Review } from "../../../review/database/model";
import { Shipment } from "../../../shipment/database/model";
import { ICompany, ICompanyModel } from "../interface";
import { CompanyAccount } from "../model";

/** Company account service. */
export class CompanyAccService {
  public db = "Company";

  private companyAccModel: ICompanyModel;
  private rider = Rider;

  constructor() {
    this.companyAccModel = CompanyAccount;
  }

  /**
   * Creates a new company document
   * @returns new company account document
   */
  public async createAccount(data: any) {
    // step 1: check for duplicate account
    const companyNameExists = await this.companyAccModel.findByCompanyName(
      data?.company_name
    );

    if (companyNameExists)
      sendError.duplicateRequestError(
        "An account with that company name already exists. Please log in, or try again."
      );

    const companyEmailExists = await this.companyAccModel.findByEmail(
      data?.contact?.email
    );

    if (companyEmailExists)
      sendError.duplicateRequestError(
        "An account already exists for that email. Please log in, or try again."
      );

    // step 2: create a new company account
    const newCompanyAcc = await this.companyAccModel.create(data);

    return newCompanyAcc;
  }

  /** Authenticates user email */
  public async authenticateEmail(data: any) {
    const foundAccount = await this.findByEmail(data?.email);

    if (data?.verification_code.toString() !== data?.code.toString())
      sendError.BadRequestError("Oops! That code was not a match, try again.");

    foundAccount.verified_email = true;
    await foundAccount.save();

    return foundAccount;
  }

  /**
   * @note Authentication is the process of *verifying* the **identity** of the client making a request to the server. This `function` therefore is for validating the provided `data` against the database.
   * @param data *{ email, password }*
   * @returns Company account Document */
  public async authenticate({
    email,
    password,
  }: {
    email: string;
    password: string;
  }) {
    const foundAccount = await this.companyAccModel.findByEmail(email);

    if (!foundAccount)
      sendError.unauthenticatedError(`Invalid email or password!`);

    const passwordIsValid = await foundAccount.verifyPassword(password);

    if (!passwordIsValid)
      sendError.unauthenticatedError(`Invalid email or password!`);

    return foundAccount;
  }

  /** Finds a user OR account by their email address */
  public async findByEmail(email: string) {
    const foundAccount = await this.companyAccModel.findByEmail(email);

    if (!foundAccount)
      sendError.notfoundError(
        "Sorry, we could not find this user in our database."
      );

    return foundAccount;
  }

  /** Verifies code for request to reset forgotten password
   * @returns access token
   */
  public async verifyPasswordResetCode(data: any) {
    const foundAccount = await this.findByEmail(data.email);

    if (data.password_reset_code.toString() !== data.code.toString())
      sendError.BadRequestError("Oops! That code was not a match, try again.");

    if (Date.now() > data.expiresAt)
      sendError.BadRequestError("Sorry, that code expired. Try again.");

    return foundAccount.createAccessToken();
  }

  /** Updates user password
   * @returns Company account Document
   */
  public resetPassword = async (data: any) => {
    const foundAccount = await this.companyAccModel.findById(data.userId);

    if (!foundAccount)
      sendError.notfoundError(
        "Sorry, we could not find this user in our database"
      );

    foundAccount.password = data.new_password;
    await foundAccount.save();

    return foundAccount;
  };

  /** Updates user password
   * @returns User Document
   */
  public updatePassword = async (userId: string, data: any) => {
    const foundUser = await this.companyAccModel.findById(userId);

    if (!foundUser) sendError.unauthorizationError();

    const oldPasswordIsValid = await foundUser.verifyPassword(
      data.old_password
    );

    if (!oldPasswordIsValid)
      sendError.unauthorizationError("Current password is incorrect");

    foundUser.password = data.new_password;
    await foundUser.save();

    return foundUser;
  };

  public async getRider(riderId: string) {
    const rider = await this.rider.findById(riderId);

    if (!rider)
      sendError.notfoundError("We did not find that rider in our records.");

    return rider;
  }

  public async getRiders({
    company,
    query,
  }: {
    company: CustomGenericDocument<ICompany>;
    query?: Record<string, any>;
  }) {
    const { sort, status } = query;

    if (query?.page < 1 || query?.limit < 1)
      sendError.BadRequestError(
        "'limit' or 'page' query params must be positive numbers"
      );

    // pagination
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    let queryObject: Record<string, any> = {
      company: company._id,
      company_id: company.company_id,
    };

    if (status) {
      queryObject = { ...queryObject, status };
    }

    let sortObject: Record<string, any> = { createdAt: -1 };

    if (sort) {
      const sortList = sort.split(",") as string[];

      sortList.forEach((val) => {
        const order = val.trim().startsWith("-") ? -1 : 1;
        const field = val.trim().startsWith("-")
          ? val.trim().substring(1)
          : val.trim();
        sortObject[field] = order;
      });
    }

    const pipeline: PipelineStage[] = [
      {
        $match: queryObject,
      },
      { $skip: skip },
      { $limit: limit },
      { $sort: sortObject },

      {
        $project: {
          _id: 1,
          first_name: 1,
          last_name: 1,
          email: 1,
          avatarUrl: 1,
          bike_brand: 1,
          plate_number: 1,
          outstanding_commision: 1,
          status: 1,
        },
      },
    ];

    const riders = await this.rider.aggregate(pipeline);

    return riders;
  }

  public async updateRiderStatus(riderId: string, suspended: boolean = false) {
    const rider = await this.rider.findById(riderId);

    if (!rider)
      sendError.notfoundError("We did not find that rider in our records.");

    rider.status = suspended === true ? "suspended" : "active";
    await rider.save();

    return rider;
  }

  /**
   * Fetch all companies and their registered riders.
   * @param {Object} query - Query parameters for sorting, pagination, and filtering.
   * @returns {Promise<Object[]>} - List of companies with their riders.
   */
  public async getAllCompaniesWithRiders(query: any): Promise<ICompany[]> {
    const { sort, page = 1, limit = 10 } = query;

    if (page < 1 || limit < 1) {
      throw new Error(
        "'limit' or 'page' query params must be positive numbers"
      );
    }

    const skip = (page - 1) * limit;

    // Sorting logic for companies
    let sortObject: Record<string, 1 | -1> = { createdAt: -1 }; // Default: sort by creation date descending
    if (sort) {
      const sortList = sort.split(",").map((val: string) => {
        const order = val.startsWith("-") ? -1 : 1;
        const field = val.startsWith("-") ? val.substring(1) : val;
        return { [field]: order };
      });

      sortObject = sortList.reduce(
        (acc: any, cur: any) => ({ ...acc, ...cur }),
        {}
      );
    }

    // Aggregation pipeline for fetching companies and their riders
    const pipeline: PipelineStage[] = [
      {
        $lookup: {
          from: "riders", // Assuming the rider collection is named 'riders'
          localField: "_id",
          foreignField: "company", // Assuming the `company` field in riders references the company ID
          as: "riders",
        },
      },
      {
        $project: {
          _id: 1,
          company_id: 1,
          company_name: 1,
          contact: 1,
          riders: {
            _id: 1,
            first_name: 1,
            last_name: 1,
            email: 1,
            bike_brand: 1,
            plate_number: 1,
            status: 1,
          },
        },
      },
      { $sort: sortObject },
      { $skip: skip },
      { $limit: limit },
    ];

    return await this.companyAccModel.aggregate(pipeline);
  }

  public lookupRider = async (
    company: CustomGenericDocument<ICompany>,
    riderId: string,
    query?: Record<string, any>
  ) => {
    const rider = await Rider.findOne({
      company: { $eq: new mongoose.Types.ObjectId(company._id) },
    });

    if (!rider) {
      sendError.notfoundError("This rider is not register under this company");
    }

    const { sort } = query;
    // pagination
    const page = Number(query?.page) || 1;
    const limit = Number(query?.limit) || 10;
    const skip = (page - 1) * limit;

    let reportResult = Report.find({ riderId });
    let reviewResult = Review.find({ riderId });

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

    const total_reviews = await Review.countDocuments({ riderId });
    const total_reports = await Report.countDocuments({ riderId });
    const total_delivered_shipments = await Shipment.countDocuments({
      riderId,
      status: "delivered",
    });

    const total_shipment_pending = await Shipment.countDocuments({
      riderId,
      status: "pending",
    });

    const total_shipment_canceled = await Shipment.countDocuments({
      riderId,
      status: "canceled",
    });

    const delivered_shipments = await Shipment.find({
      riderId,
      status: "delivered",
    })
      .skip(skip)
      .limit(limit)
      .sort("-createdAt");

    const pending_shipments = await Shipment.find({
      riderId,
      status: "pending",
    })
      .skip(skip)
      .limit(limit)
      .sort("-createdAt");

    const canceled_shipments = await Shipment.find({
      riderId,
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
        title: "Total Shipment Rejected",
        total: total_shipment_canceled,
        shipments: canceled_shipments,
      },
    ];

    return { summary, reports, reviews };
  };
}

/**
 * Service handles direct company-account-related database queries
 * @instance {CompanyAccService}
 */
export const companyAccService = new CompanyAccService();

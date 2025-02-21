import { CookieOptions, Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { CustomRequest } from "../../../types";
import {
  Email,
  sendError,
  uploadImageToCloudinary,
  selectivelyUpdateRiderProfile,
  deleteImageFromCloudinary,
} from "../../../library";
import { envs, timeIn } from "../../../config";

import {
  UserService,
  userService,
  User,
  IUserModel,
} from "../../users/database";
import mongoose, { PipelineStage } from "mongoose";

export class VendorController {
  public db = "Vendor";
  protected userService: UserService;
  protected userModel: IUserModel;

  private mail: Email;

  constructor() {
    this.userService = userService;
    this.userModel = User;
  }

  /**
   * Handles request to get a rider profile
   * @route {GET} /api/v1/v/:vendorId/profile
   * @access protected
   */
  public getVendor = async (req: CustomRequest, res: Response) => {
    // Fetch the specific vendor by ID
    const pipeline: PipelineStage[] = [
      // Match vendor by ID
      {
        $match: {
          account_type: "vendor",
          _id: new mongoose.Types.ObjectId(req.params.vendorId), // Match based on the vendor ID
        },
      },

      // Lookup shipments related to the vendor
      {
        $lookup: {
          from: "shipments",
          localField: "_id",
          foreignField: "createdBy",
          as: "shipments",
        },
      },

      // Lookup transactions related to the vendor
      {
        $lookup: {
          from: "transactions",
          localField: "_id",
          foreignField: "customer_id",
          as: "payments",
        },
      },

      // Ensure fields are arrays before checking their size
      {
        $addFields: {
          shipments: { $ifNull: ["$shipments", []] },
          payments: { $ifNull: ["$payments", []] },
          addresses: { $ifNull: ["$addresses", []] },
          fullName: { $concat: ["$first_name", " ", "$last_name"] }, // Virtual field
          totalShipments: { $size: "$shipments" },
          totalPayments: { $size: "$payments" },
        },
      },

      // Transform empty arrays into null vendors
      {
        $addFields: {
          shipments: {
            $cond: {
              if: { $eq: [{ $size: "$shipments" }, 0] },
              then: null,
              else: { $arrayElemAt: ["$shipments", 0] }, // Take the first shipment
            },
          },
          payments: {
            $cond: {
              if: { $eq: [{ $size: "$payments" }, 0] },
              then: null,
              else: { $arrayElemAt: ["$payments", 0] }, // Take the first payment
            },
          },
          addresses: {
            $cond: {
              if: { $eq: [{ $size: "$addresses" }, 0] },
              then: null,
              else: "$addresses", // Keep addresses as an array
            },
          },
        },
      },

      // Project final output structure
      {
        $project: {
          _id: 1,
          fullName: 1,
          email: 1,
          phone: 1,
          accountType: 1,
          totalShipments: 1,
          totalPayments: 1,
          shipments: {
            _id: 1,
            tracking_number: 1,
            status: 1,
            package_category: 1,
            sender: 1,
            receiver: 1,
            estimatedDeliveryTime: 1,
          },

          payments: {
            _id: 1,
            amount: 1,
            ref: 1,
            type: 1,
            shipment_tracking: 1,
            transaction_id: 1,
            status: 1,
            initiatedAt: 1,
            completedAt: 1,
          },

          addresses: 1, // Keep addresses as an array
        },
      },
    ];

    // Execute the aggregation
    const vendor = await this.userModel.aggregate(pipeline);

    // If vendor not found, return an error response
    if (vendor.length === 0) {
      return res.status(status.NOT_FOUND).json({
        success: false,
        message: "Vendor not found",
      });
    }

    return res.status(status.OK).json({
      success: true,
      message: "Vendor fetched successfully",
      data: {
        vendor: vendor[0], // Return the first (and only) vendor found
      },
    });
  };

  /**
   * Handles request to delete a rider
   * @route {DELETE} /api/v1/v/:vendorId
   * @access protected
   */
  public deleteVendor = async (req: CustomRequest, res: Response) => {
    const vendorId = req.params.vendorId;

    // Find vendor by vendorId
    const rider = await this.userModel.findOne({
      account_type: "vendor",
      _id: vendorId,
    });

    if (!rider)
      return sendError.notfoundError(
        "Sorry, we could not find this vendor in our database."
      );

    // Delete the vendors from the database
    await this.userModel.findOneAndDelete({ id: vendorId });

    // Return success response
    return res
      .status(status.OK)
      .json({ success: true, message: "Vendor deleted successfully." });
  };

  /**
   * Handles request to delete a rider
   * @route {GET} /api/v1/v/vendors
   * @access protected
   */
  public getVendors = async (req: CustomRequest, res: Response) => {
    // Fetch all vendors
    const pipeline: PipelineStage[] = [
      // Match users based on account type
      {
        $match: {
          account_type: "vendor",
        },
      },

      // Lookup shipments related to the vendor
      {
        $lookup: {
          from: "shipments",
          localField: "_id",
          foreignField: "createdBy",
          as: "shipments",
        },
      },

      // Lookup transactions related to the vendor
      {
        $lookup: {
          from: "transactions",
          localField: "_id",
          foreignField: "customer_id",
          as: "payments",
        },
      },

      // Ensure fields are arrays before checking their size
      {
        $addFields: {
          shipments: { $ifNull: ["$shipments", []] },
          payments: { $ifNull: ["$payments", []] },
          fullName: { $concat: ["$first_name", " ", "$last_name"] }, // Virtual field
          totalShipments: { $size: "$shipments" },
          totalPayments: { $size: "$payments" },
        },
      },

      // Transform empty arrays into null vendors
      {
        $addFields: {
          shipments: {
            $cond: {
              if: { $eq: [{ $size: "$shipments" }, 0] },
              then: null,
              else: { $arrayElemAt: ["$shipments", 0] }, // Take the first shipment
            },
          },
          payments: {
            $cond: {
              if: { $eq: [{ $size: "$payments" }, 0] },
              then: null,
              else: { $arrayElemAt: ["$payments", 0] }, // Take the first payment
            },
          },
          addresses: {
            $cond: {
              if: { $eq: [{ $size: "$addresses" }, 0] },
              then: null,
              else: "$addresses", // Keep addresses as an array
            },
          },
        },
      },

      // Project final output structure
      {
        $project: {
          _id: 1,
          fullName: 1,
          email: 1,
          phone: 1,
          accountType: 1,
          addresses: 1, // Keep addresses as an array
          totalShipments: 1,
          totalPayments: 1,
          shipments: {
            _id: 1,
            tracking_number: 1,
            status: 1,
            package_category: 1,
            sender: 1,
            receiver: 1,
            estimatedDeliveryTime: 1,
          },

          payments: {
            _id: 1,
            amount: 1,
            ref: 1,
            type: 1,
            shipment_tracking: 1,
            transaction_id: 1,
            status: 1,
            initiatedAt: 1,
            completedAt: 1,
          },
        },
      },
    ];

    // Execute the aggregation
    const vendors = await this.userModel.aggregate(pipeline);

    return res.status(status.OK).json({
      success: true,
      message: "Vendors fetch successfully",
      data: {
        vendors,
      },
    });
  };
}

export const vendorController = new VendorController();

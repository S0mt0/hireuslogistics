import { Response } from "express";
import { StatusCodes as status } from "http-status-codes";

import { AppListService, appListService } from "../database/service";

import { CustomRequest } from "../../../types";

export class AppListController {
  private service: AppListService;

  constructor() {
    this.service = appListService;
  }

  /**
   * Gets app list
   * @route {GET} /api/v1/app-lists
   * @access public
   */
  public getAppList = async (req: CustomRequest, res: Response) => {
    const query = req.query;

    const app_list = await this.service.getAppLists(query);

    return res.status(status.OK).json({
      success: true,
      data: { app_list },
    });
  };

  /**
   * Adds a new business category
   * @route {POST} /api/v1/app-lists/business
   * @access admin only
   */
  public createBizCategory = async (req: CustomRequest, res: Response) => {
    const payload = req.body.business_categories;

    const business_categories = await this.service.addBizCat(payload);

    return res.status(status.CREATED).json({
      success: true,
      message: "New biz category added successfully",
      data: { business_categories },
    });
  };

  /**
   * Adds a new business category
   * @route {POST} /api/v1/app-lists/package
   * @access admin only
   */
  public createPackageCategory = async (req: CustomRequest, res: Response) => {
    const payload = req.body.package_categories;

    const package_categories = await this.service.addPackageCat(payload);

    return res.status(status.CREATED).json({
      success: true,
      message: "New package category added successfully",
      data: { package_categories },
    });
  };

  /**
   * Adds new shipment cancellation reasons
   * @route {POST} /api/v1/app-lists/cr
   * @access admin only
   */
  public createC_R = async (req: CustomRequest, res: Response) => {
    const payload = req.body.cancellation_reasons;

    const cancellation_reasons =
      await this.service.addCancellationReason(payload);

    return res.status(status.CREATED).json({
      success: true,
      message: "Success",
      data: { cancellation_reasons },
    });
  };

  /**
   * Deletes shipment cancellation reason
   * @route {DELETE} /api/v1/app-lists/cr
   * @access admin only
   */
  public removeC_R = async (req: CustomRequest, res: Response) => {
    const payload = req.body.cancellation_reasons;

    const cancellation_reasons = await this.service.deleteReason(payload);

    return res.status(status.OK).json({
      success: true,
      message: "Success",
      data: { cancellation_reasons },
    });
  };

  /**
   * Deletes a business category
   * @route {DELETE} /api/v1/app-lists/business
   * @access admin only
   */
  public removeBizCat = async (req: CustomRequest, res: Response) => {
    const payload = req.body.business_categories;

    const business_categories = await this.service.deleteBizCat(payload);

    return res.status(status.OK).json({
      success: true,
      message: "Biz category deleted successfully",
      data: { business_categories },
    });
  };

  /**
   * Deletes a package category
   * @route {DELETE} /api/v1/app-lists/package
   * @access admin only
   */
  public removePackageCat = async (req: CustomRequest, res: Response) => {
    const payload = req.body.package_categories;

    const package_categories = await this.service.deletePackageCat(payload);

    return res.status(status.OK).json({
      success: true,
      message: "Package category deleted successfully",
      data: { package_categories },
    });
  };
}

/** Class containing all appList handlers */
export const controller = new AppListController();

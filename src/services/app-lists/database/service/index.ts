import { IAppListModel } from "../interface";
import { AppList } from "../model";

import { sendError } from "../../../../library";

/** AppList Service Class. */
export class AppListService {
  public db = "AppList";
  private appListModel: IAppListModel;

  constructor() {
    this.appListModel = AppList;
  }

  public async getAppLists(query?: Record<string, any>) {
    let result = this.appListModel.findOne({});

    const { fields } = query;

    // fields selection
    if (fields) {
      const fieldsList = fields.split(",").join(" ");
      result = result.select(fieldsList) as any;
    }

    const appList = await result;

    if (!appList)
      sendError.notfoundError(
        "No document was found in the app-list collection"
      );

    return appList;
  }

  public async addBizCat(data: string[]) {
    const appList = await this.appListModel.findOne({});

    if (!appList)
      sendError.BadRequestError("No document was found in this collection");

    const bizCategories = appList.business_categories;
    const lowercasedData = data.map((category) =>
      category.toLowerCase().trim()
    );

    const newCategories = lowercasedData.filter(
      (category) => !bizCategories.includes(category)
    );

    newCategories.forEach((category) => {
      appList.business_categories.push(category);
    });

    await appList.save();

    return appList.business_categories;
  }

  public async addPackageCat(data: string[]) {
    const appList = await this.appListModel.findOne({});

    if (!appList)
      sendError.BadRequestError("No document was found in this collection");

    const packageCategories = appList.package_categories;
    const lowercasedData = data.map((category) =>
      category.toLowerCase().trim()
    );

    const newCategories = lowercasedData.filter(
      (category) => !packageCategories.includes(category)
    );

    newCategories.forEach((category) => {
      appList.package_categories.push(category);
    });

    await appList.save();

    return appList.package_categories;
  }

  public async addCancellationReason(data: string[]) {
    const appList = await this.appListModel.findOne({});

    if (!appList)
      sendError.BadRequestError("No document was found in this collection");

    const cancellationReasons = appList.cancellation_reasons;
    const lowercasedData = data.map((reason) => reason.toLowerCase().trim());

    const newReasons = lowercasedData.filter(
      (reason) => !cancellationReasons.includes(reason)
    );

    newReasons.forEach((reason) => {
      appList.cancellation_reasons.push(reason);
    });

    await appList.save();

    return appList.cancellation_reasons;
  }

  public async deleteReason(data: string[]) {
    const appList = await this.appListModel.findOne({});

    if (!appList)
      sendError.BadRequestError("No document was found in this collection");

    const cancellationReasons = appList.cancellation_reasons;
    const lowercasedData = data.map((reason) => reason.toLowerCase().trim());

    const filteredReasons = cancellationReasons.filter(
      (reason) => !lowercasedData.includes(reason)
    );

    appList.cancellation_reasons = filteredReasons;

    await appList.save();

    return appList.cancellation_reasons;
  }

  public async deleteBizCat(data: string[]) {
    const appList = await this.appListModel.findOne({});

    if (!appList)
      sendError.BadRequestError("No document was found in this collection");

    const bizCategories = appList.business_categories;
    const lowercasedData = data.map((reason) => reason.toLowerCase().trim());

    const filteredBizCats = bizCategories.filter(
      (bizCat) => !lowercasedData.includes(bizCat)
    );

    appList.business_categories = filteredBizCats;

    await appList.save();

    return appList.business_categories;
  }

  public async deletePackageCat(data: string[]) {
    const appList = await this.appListModel.findOne({});

    if (!appList)
      sendError.BadRequestError("No document was found in this collection");

    const packageCategories = appList.package_categories;
    const lowercasedData = data.map((reason) => reason.toLowerCase().trim());

    const filteredPackageCats = packageCategories.filter(
      (packageCat) => !lowercasedData.includes(packageCat)
    );

    appList.business_categories = filteredPackageCats;

    await appList.save();

    return appList.package_categories;
  }
}

/** Instance of the AppListService class used to handle categories-related database queries */
export const appListService = new AppListService();

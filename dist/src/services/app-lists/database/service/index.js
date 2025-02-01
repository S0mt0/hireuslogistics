"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.appListService = exports.AppListService = void 0;
const model_1 = require("../model");
const library_1 = require("../../../../library");
/** AppList Service Class. */
class AppListService {
    constructor() {
        this.db = "AppList";
        this.appListModel = model_1.AppList;
    }
    getAppLists(query) {
        return __awaiter(this, void 0, void 0, function* () {
            let result = this.appListModel.findOne({});
            const { fields } = query;
            // fields selection
            if (fields) {
                const fieldsList = fields.split(",").join(" ");
                result = result.select(fieldsList);
            }
            const appList = yield result;
            if (!appList)
                library_1.sendError.notfoundError("No document was found in the app-list collection");
            return appList;
        });
    }
    addBizCat(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const appList = yield this.appListModel.findOne({});
            if (!appList)
                library_1.sendError.BadRequestError("No document was found in this collection");
            const bizCategories = appList.business_categories;
            const lowercasedData = data.map((category) => category.toLowerCase().trim());
            const newCategories = lowercasedData.filter((category) => !bizCategories.includes(category));
            newCategories.forEach((category) => {
                appList.business_categories.push(category);
            });
            yield appList.save();
            return appList.business_categories;
        });
    }
    addPackageCat(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const appList = yield this.appListModel.findOne({});
            if (!appList)
                library_1.sendError.BadRequestError("No document was found in this collection");
            const packageCategories = appList.package_categories;
            const lowercasedData = data.map((category) => category.toLowerCase().trim());
            const newCategories = lowercasedData.filter((category) => !packageCategories.includes(category));
            newCategories.forEach((category) => {
                appList.package_categories.push(category);
            });
            yield appList.save();
            return appList.package_categories;
        });
    }
    addCancellationReason(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const appList = yield this.appListModel.findOne({});
            if (!appList)
                library_1.sendError.BadRequestError("No document was found in this collection");
            const cancellationReasons = appList.cancellation_reasons;
            const lowercasedData = data.map((reason) => reason.toLowerCase().trim());
            const newReasons = lowercasedData.filter((reason) => !cancellationReasons.includes(reason));
            newReasons.forEach((reason) => {
                appList.cancellation_reasons.push(reason);
            });
            yield appList.save();
            return appList.cancellation_reasons;
        });
    }
    deleteReason(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const appList = yield this.appListModel.findOne({});
            if (!appList)
                library_1.sendError.BadRequestError("No document was found in this collection");
            const cancellationReasons = appList.cancellation_reasons;
            const lowercasedData = data.map((reason) => reason.toLowerCase().trim());
            const filteredReasons = cancellationReasons.filter((reason) => !lowercasedData.includes(reason));
            appList.cancellation_reasons = filteredReasons;
            yield appList.save();
            return appList.cancellation_reasons;
        });
    }
    deleteBizCat(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const appList = yield this.appListModel.findOne({});
            if (!appList)
                library_1.sendError.BadRequestError("No document was found in this collection");
            const bizCategories = appList.business_categories;
            const lowercasedData = data.map((reason) => reason.toLowerCase().trim());
            const filteredBizCats = bizCategories.filter((bizCat) => !lowercasedData.includes(bizCat));
            appList.business_categories = filteredBizCats;
            yield appList.save();
            return appList.business_categories;
        });
    }
    deletePackageCat(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const appList = yield this.appListModel.findOne({});
            if (!appList)
                library_1.sendError.BadRequestError("No document was found in this collection");
            const packageCategories = appList.package_categories;
            const lowercasedData = data.map((reason) => reason.toLowerCase().trim());
            const filteredPackageCats = packageCategories.filter((packageCat) => !lowercasedData.includes(packageCat));
            appList.business_categories = filteredPackageCats;
            yield appList.save();
            return appList.package_categories;
        });
    }
}
exports.AppListService = AppListService;
/** Instance of the AppListService class used to handle categories-related database queries */
exports.appListService = new AppListService();
//# sourceMappingURL=index.js.map
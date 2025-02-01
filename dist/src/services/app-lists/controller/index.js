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
exports.controller = exports.AppListController = void 0;
const http_status_codes_1 = require("http-status-codes");
const service_1 = require("../database/service");
class AppListController {
    constructor() {
        /**
         * Gets app list
         * @route {GET} /api/v1/app-lists
         * @access public
         */
        this.getAppList = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const query = req.query;
            const app_list = yield this.service.getAppLists(query);
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                data: { app_list },
            });
        });
        /**
         * Adds a new business category
         * @route {POST} /api/v1/app-lists/business
         * @access admin only
         */
        this.createBizCategory = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const payload = req.body.business_categories;
            const business_categories = yield this.service.addBizCat(payload);
            return res.status(http_status_codes_1.StatusCodes.CREATED).json({
                success: true,
                message: "New biz category added successfully",
                data: { business_categories },
            });
        });
        /**
         * Adds a new business category
         * @route {POST} /api/v1/app-lists/package
         * @access admin only
         */
        this.createPackageCategory = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const payload = req.body.package_categories;
            const package_categories = yield this.service.addPackageCat(payload);
            return res.status(http_status_codes_1.StatusCodes.CREATED).json({
                success: true,
                message: "New package category added successfully",
                data: { package_categories },
            });
        });
        /**
         * Adds new shipment cancellation reasons
         * @route {POST} /api/v1/app-lists/cr
         * @access admin only
         */
        this.createC_R = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const payload = req.body.cancellation_reasons;
            const cancellation_reasons = yield this.service.addCancellationReason(payload);
            return res.status(http_status_codes_1.StatusCodes.CREATED).json({
                success: true,
                message: "Success",
                data: { cancellation_reasons },
            });
        });
        /**
         * Deletes shipment cancellation reason
         * @route {DELETE} /api/v1/app-lists/cr
         * @access admin only
         */
        this.removeC_R = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const payload = req.body.cancellation_reasons;
            const cancellation_reasons = yield this.service.deleteReason(payload);
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Success",
                data: { cancellation_reasons },
            });
        });
        /**
         * Deletes a business category
         * @route {DELETE} /api/v1/app-lists/business
         * @access admin only
         */
        this.removeBizCat = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const payload = req.body.business_categories;
            const business_categories = yield this.service.deleteBizCat(payload);
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Biz category deleted successfully",
                data: { business_categories },
            });
        });
        /**
         * Deletes a package category
         * @route {DELETE} /api/v1/app-lists/package
         * @access admin only
         */
        this.removePackageCat = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const payload = req.body.package_categories;
            const package_categories = yield this.service.deletePackageCat(payload);
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Package category deleted successfully",
                data: { package_categories },
            });
        });
        this.service = service_1.appListService;
    }
}
exports.AppListController = AppListController;
/** Class containing all appList handlers */
exports.controller = new AppListController();
//# sourceMappingURL=index.js.map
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
exports.controller = void 0;
const http_status_codes_1 = require("http-status-codes");
const library_1 = require("./../../../library");
const service_1 = require("../database/service");
const model_1 = require("../database/model");
class CompanyController {
    constructor() {
        this.db = "Company";
        this.getProfile = (req, res) => __awaiter(this, void 0, void 0, function* () {
            return res
                .status(http_status_codes_1.StatusCodes.OK)
                .json({ success: true, data: { company: req.session.company } });
        });
        this.changePassword = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const user = req.session.company;
            const payload = req.body;
            const oldPasswordIsValid = yield user.verifyPassword(payload.old_password);
            if (!oldPasswordIsValid)
                library_1.sendError.unauthorizationError("Current password is incorrect");
            user.password = payload.new_password;
            yield user.save();
            return res
                .status(http_status_codes_1.StatusCodes.OK)
                .json({ success: true, message: "Password update successful" });
        });
        this.updateProfile = (req, res) => __awaiter(this, void 0, void 0, function* () {
            let payload = req.body;
            const file = req.files;
            const company = req.session.company;
            if (company.status === "suspended")
                library_1.sendError.unauthorizationError("Your account has been suspended👊🚫! Please contact the admin.");
            const oldLogoUrl = company.logoUrl;
            let logoUrl = company.logoUrl;
            if (file &&
                (file === null || file === void 0 ? void 0 : file.avatar) &&
                Object.keys(file.avatar).length &&
                Object.values(file.avatar).length) {
                logoUrl = yield (0, library_1.uploadImageToCloudinary)(file.avatar);
                // Delete company's old profile avatar after successful profile update and image upload to save cloud storage
                if (logoUrl !== oldLogoUrl)
                    yield (0, library_1.deleteImageFromCloudinary)(oldLogoUrl);
            }
            const updated_profile = yield (0, library_1.selectivelyUpdateCompanyProfile)(company, Object.assign(Object.assign({}, payload), { logoUrl }));
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Profile updated successfully",
                data: { company: updated_profile },
            });
        });
        this.lookupRider = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { riderId } = req.params;
            if (!riderId)
                library_1.sendError.BadRequestError("Missing rider ID");
            (0, library_1.validateObjectId)(riderId);
            const rider = yield this.service.getRider(riderId);
            return res.status(http_status_codes_1.StatusCodes.OK).json({ success: true, data: { rider } });
        });
        this.handleRiderStatus = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { riderId } = req.params;
            const { suspended } = req.query;
            if (!riderId)
                library_1.sendError.BadRequestError("Missing rider ID");
            (0, library_1.validateObjectId)(riderId);
            let stat = false;
            if (typeof suspended === "string" && suspended === "true")
                stat = true;
            if (typeof suspended !== "string" && typeof suspended === "boolean")
                stat = suspended;
            const rider = yield this.service.updateRiderStatus(riderId, stat);
            const message = rider.status === "suspended"
                ? `Yo, rider "${rider.rider_id}" has just been suspended👊`
                : `Rider "${rider.rider_id}" is active again😊🌻🪴`;
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message,
            });
        });
        this.getRiders = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const riders = yield this.service.getRiders({
                query: req.query,
                company: req.session.company,
            });
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                data: { nbHits: riders.length, riders },
            });
        });
        /**
         * Controller to fetch all companies and their registered riders.
         * @param {CustomRequest} req - Express CustomRequest object.
         * @param {import("express").Response} res - Express response object.
         */
        this.fetchAllCompaniesWithRiders = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { query } = req;
            const companiesWithRiders = yield this.service.getAllCompaniesWithRiders(query);
            res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Companies and their riders fetched successfully",
                data: companiesWithRiders,
            });
        });
        this.model = model_1.CompanyAccount;
        this.service = service_1.companyAccService;
    }
}
/** All company routes handlers */
exports.controller = new CompanyController();
//# sourceMappingURL=index.js.map
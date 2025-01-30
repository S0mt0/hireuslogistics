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
const index_1 = require("../../admin/index");
class UserController extends index_1.AdminController {
    constructor() {
        super();
        this.getProfile = (req, res) => __awaiter(this, void 0, void 0, function* () {
            return res
                .status(http_status_codes_1.StatusCodes.OK)
                .json({ success: true, data: { user: req.session.user } });
        });
        this.lookupRider = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { riderId } = req.params;
            if (!riderId)
                library_1.sendError.BadRequestError("Missing rider ID");
            (0, library_1.validateObjectId)(riderId);
            const rider = yield this.userService.getRider(riderId);
            return res.status(http_status_codes_1.StatusCodes.OK).json({ success: true, data: { rider } });
        });
        this.changePassword = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const payload = req.body;
            const user = req.session.user;
            const oldPasswordIsValid = yield user.verifyPassword(payload.old_password);
            if (!oldPasswordIsValid)
                library_1.sendError.BadRequestError("Current password is incorrect");
            user.password = payload.new_password;
            yield user.save();
            return res
                .status(http_status_codes_1.StatusCodes.OK)
                .json({ success: true, message: "Password update successful" });
        });
        this.updateProfile = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const file = req.files;
            const user = req.session.user;
            const oldAvatarUrl = user.avatarUrl;
            let avatarUrl = user.avatarUrl;
            if (file &&
                (file === null || file === void 0 ? void 0 : file.avatar) &&
                Object.keys(file.avatar).length &&
                Object.values(file.avatar).length) {
                avatarUrl = yield (0, library_1.uploadImageToCloudinary)(file.avatar);
                // Delete user's old profile avatar after successful profile update and image upload to save cloud storage
                if (avatarUrl !== oldAvatarUrl)
                    yield (0, library_1.deleteImageFromCloudinary)(oldAvatarUrl);
            }
            const updated_profile = yield (0, library_1.selectivelyUpdateUserProfile)(user, Object.assign(Object.assign({}, req.body), { avatarUrl }));
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Profile updated successfully",
                data: { user: updated_profile },
            });
        });
        this.addAddress = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const payload = req.body;
            const user = req.session.user;
            const addresses = user.addresses;
            const foundAddress = addresses.find((address) => address.address_text === (payload === null || payload === void 0 ? void 0 : payload.address_text) &&
                address.latitude === (payload === null || payload === void 0 ? void 0 : payload.latitude) &&
                address.longitude === (payload === null || payload === void 0 ? void 0 : payload.longitude));
            if (foundAddress)
                library_1.sendError.duplicateRequestError("That address already exists, try again.");
            user.addresses.push(payload);
            yield user.save();
            return res.status(http_status_codes_1.StatusCodes.CREATED).json({
                success: true,
                message: "You have successfully added a new address",
                data: { user },
            });
        });
        this.updateAddress = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const user = req.session.user;
            const { addressId } = req.params;
            if (!addressId)
                return library_1.sendError.BadRequestError("Missing address id");
            user.addresses = user.addresses.map((address) => address.addressId === addressId ? Object.assign(Object.assign({}, address), req.body) : address);
            yield user.save();
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Your address has been updated",
                data: { user },
            });
        });
        this.removeAddress = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const user = req.session.user;
            const { addressId } = req.params;
            if (!addressId)
                return library_1.sendError.BadRequestError("Missing address id");
            user.addresses = user.addresses.filter((address) => address.addressId !== addressId);
            yield user.save();
            return res.status(http_status_codes_1.StatusCodes.OK).json({
                success: true,
                message: "Your address been deleted",
                data: { user },
            });
        });
    }
}
/** All user routes handlers */
exports.controller = new UserController();
//# sourceMappingURL=main.js.map
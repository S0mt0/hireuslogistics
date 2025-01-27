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
exports.userService = exports.UserService = void 0;
const config_1 = require("../../../../config");
const library_1 = require("../../../../library");
const model_1 = require("../model");
const model_2 = require("../../../rider/database/model");
/** User service class. */
class UserService {
    constructor(userModel = model_1.User, riderModel = model_2.Rider) {
        this.userModel = userModel;
        this.riderModel = riderModel;
        this.db = "User";
        /** Updates user password
         * @returns User Document */
        this.resetPassword = (data) => __awaiter(this, void 0, void 0, function* () {
            const foundUser = yield this.userModel.findById(data.userId);
            if (!foundUser)
                library_1.sendError.notfoundError("Sorry, we could not find this user in our database");
            foundUser.password = data.new_password;
            yield foundUser.save();
            return foundUser;
        });
        /** Updates user password
         * @returns User Document */
        this.updatePassword = (userId, data) => __awaiter(this, void 0, void 0, function* () {
            const foundUser = yield this.userModel.findById(userId);
            if (!foundUser)
                library_1.sendError.notfoundError("We could not find that user in our database");
            const oldPasswordIsValid = yield foundUser.verifyPassword(data.old_password);
            if (!oldPasswordIsValid)
                library_1.sendError.BadRequestError("Current password is incorrect");
            foundUser.password = data.new_password;
            yield foundUser.save();
            return foundUser;
        });
        /** Updates user profile
         * @returns User Document
         */
        this.updateUser = (userId, data) => __awaiter(this, void 0, void 0, function* () {
            const updated_user = yield this.userModel.findByIdAndUpdate(userId, data, {
                runValidators: true,
                new: true,
            });
            return updated_user;
        });
    }
    /** Creates and returns a new user document */
    createAccount(data) {
        return __awaiter(this, void 0, void 0, function* () {
            // step 1: check for duplicate account
            const accountExists = yield this.userModel.findOne({
                email: data === null || data === void 0 ? void 0 : data.email,
            });
            if (accountExists)
                library_1.sendError.duplicateRequestError("Email already in use. Please log in, or try again.");
            if (data.account_type === config_1.accounts.ADMIN) {
                data = Object.assign(Object.assign({}, data), { roles: ["admin", "user"] });
            }
            // step 2: create a new user
            const newUserAcc = yield this.userModel.create(data);
            return newUserAcc;
        });
    }
    /** Authenticates user email */
    authenticateEmail(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const foundUser = yield this.findByEmail(data === null || data === void 0 ? void 0 : data.email);
            if ((data === null || data === void 0 ? void 0 : data.verification_code.toString()) !== (data === null || data === void 0 ? void 0 : data.code.toString()))
                library_1.sendError.BadRequestError("Oops! That code was not a match, try again.");
            foundUser.verified_email = true;
            yield foundUser.save();
            return foundUser;
        });
    }
    getRider(riderId) {
        return __awaiter(this, void 0, void 0, function* () {
            const rider = yield this.riderModel
                .findById(riderId)
                .select("first_name last_name email phone avatarUrl bio bike_brand plate_number presence gender -_id -company");
            if (!rider)
                library_1.sendError.notfoundError("We did not find that rider in our records.");
            return rider;
        });
    }
    /**
     * @note Authentication is the process of *verifying* the **identity** of the client making a request to the server. This `function` therefore is for validating the provided `data` against the database.
     * @param data *{ email, password }*
     * @returns User Document
     */
    authenticate({ email, password, }) {
        return __awaiter(this, void 0, void 0, function* () {
            const foundUser = yield this.userModel.findOne({ email });
            if (!foundUser)
                library_1.sendError.unauthorizationError(`Invalid email or password!`);
            const passwordIsValid = yield foundUser.verifyPassword(password);
            if (!passwordIsValid)
                library_1.sendError.unauthorizationError(`Invalid email or password!`);
            return foundUser;
        });
    }
    /** Finds a user OR account by their email address */
    findByEmail(email) {
        return __awaiter(this, void 0, void 0, function* () {
            const foundUser = yield this.userModel.findByEmail(email);
            if (!foundUser)
                library_1.sendError.notfoundError("Sorry, we could not find this user in our database.");
            return foundUser;
        });
    }
    /** Finds a user OR account by their id */
    findByUserId(id) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.userModel.findById(id);
        });
    }
    /** Verifies code for request to reset forgotten password
     * @returns access token
     */
    verifyPasswordResetCode(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const foundUser = yield this.findByEmail(data.email);
            if (data.password_reset_code.toString() !== data.code.toString())
                library_1.sendError.BadRequestError("Oops! That code was not a match, try again.");
            if (Date.now() > data.expiresAt)
                library_1.sendError.BadRequestError("Sorry, that code expired. Try again.");
            return foundUser.createAccessToken();
        });
    }
}
exports.UserService = UserService;
/**
 * Instance of the UserService class used to handle user-related database queries
 * @instance {UserService} */
exports.userService = new UserService();
//# sourceMappingURL=index.js.map
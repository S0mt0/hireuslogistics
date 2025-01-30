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
exports.companyAccService = exports.CompanyAccService = void 0;
const database_1 = require("../../../../services/rider/database");
const library_1 = require("../../../../library");
const model_1 = require("../model");
/** Company account service. */
class CompanyAccService {
    constructor() {
        this.db = "Company";
        this.rider = database_1.Rider;
        /** Updates user password
         * @returns Company account Document
         */
        this.resetPassword = (data) => __awaiter(this, void 0, void 0, function* () {
            const foundAccount = yield this.companyAccModel.findById(data.userId);
            if (!foundAccount)
                library_1.sendError.notfoundError("Sorry, we could not find this user in our database");
            foundAccount.password = data.new_password;
            yield foundAccount.save();
            return foundAccount;
        });
        /** Updates user password
         * @returns User Document
         */
        this.updatePassword = (userId, data) => __awaiter(this, void 0, void 0, function* () {
            const foundUser = yield this.companyAccModel.findById(userId);
            if (!foundUser)
                library_1.sendError.unauthorizationError();
            const oldPasswordIsValid = yield foundUser.verifyPassword(data.old_password);
            if (!oldPasswordIsValid)
                library_1.sendError.unauthorizationError("Current password is incorrect");
            foundUser.password = data.new_password;
            yield foundUser.save();
            return foundUser;
        });
        this.companyAccModel = model_1.CompanyAccount;
    }
    /**
     * Creates a new company document
     * @returns new company account document
     */
    createAccount(data) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            // step 1: check for duplicate account
            const companyNameExists = yield this.companyAccModel.findByCompanyName(data === null || data === void 0 ? void 0 : data.company_name);
            if (companyNameExists)
                library_1.sendError.duplicateRequestError("An account with that company name already exists. Please log in, or try again.");
            const companyEmailExists = yield this.companyAccModel.findByEmail((_a = data === null || data === void 0 ? void 0 : data.contact) === null || _a === void 0 ? void 0 : _a.email);
            if (companyEmailExists)
                library_1.sendError.duplicateRequestError("An account already exists for that email. Please log in, or try again.");
            // step 2: create a new company account
            const newCompanyAcc = yield this.companyAccModel.create(data);
            return newCompanyAcc;
        });
    }
    /** Authenticates user email */
    authenticateEmail(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const foundAccount = yield this.findByEmail(data === null || data === void 0 ? void 0 : data.email);
            if ((data === null || data === void 0 ? void 0 : data.verification_code.toString()) !== (data === null || data === void 0 ? void 0 : data.code.toString()))
                library_1.sendError.BadRequestError("Oops! That code was not a match, try again.");
            foundAccount.verified_email = true;
            yield foundAccount.save();
            return foundAccount;
        });
    }
    /**
     * @note Authentication is the process of *verifying* the **identity** of the client making a request to the server. This `function` therefore is for validating the provided `data` against the database.
     * @param data *{ email, password }*
     * @returns Company account Document */
    authenticate({ email, password, }) {
        return __awaiter(this, void 0, void 0, function* () {
            const foundAccount = yield this.companyAccModel.findByEmail(email);
            if (!foundAccount)
                library_1.sendError.unauthenticatedError(`Invalid email or password!`);
            const passwordIsValid = yield foundAccount.verifyPassword(password);
            if (!passwordIsValid)
                library_1.sendError.unauthenticatedError(`Invalid email or password!`);
            return foundAccount;
        });
    }
    /** Finds a user OR account by their email address */
    findByEmail(email) {
        return __awaiter(this, void 0, void 0, function* () {
            const foundAccount = yield this.companyAccModel.findByEmail(email);
            if (!foundAccount)
                library_1.sendError.notfoundError("Sorry, we could not find this user in our database.");
            return foundAccount;
        });
    }
    /** Verifies code for request to reset forgotten password
     * @returns access token
     */
    verifyPasswordResetCode(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const foundAccount = yield this.findByEmail(data.email);
            if (data.password_reset_code.toString() !== data.code.toString())
                library_1.sendError.BadRequestError("Oops! That code was not a match, try again.");
            if (Date.now() > data.expiresAt)
                library_1.sendError.BadRequestError("Sorry, that code expired. Try again.");
            return foundAccount.createAccessToken();
        });
    }
    getRider(riderId) {
        return __awaiter(this, void 0, void 0, function* () {
            const rider = yield this.rider.findById(riderId);
            if (!rider)
                library_1.sendError.notfoundError("We did not find that rider in our records.");
            return rider;
        });
    }
    getRiders({ company, query, }) {
        return __awaiter(this, void 0, void 0, function* () {
            const { sort, status } = query;
            if ((query === null || query === void 0 ? void 0 : query.page) < 1 || (query === null || query === void 0 ? void 0 : query.limit) < 1)
                library_1.sendError.BadRequestError("'limit' or 'page' query params must be positive numbers");
            // pagination
            const page = Number(query === null || query === void 0 ? void 0 : query.page) || 1;
            const limit = Number(query === null || query === void 0 ? void 0 : query.limit) || 10;
            const skip = (page - 1) * limit;
            let queryObject = {
                company: company._id,
                company_id: company.company_id,
            };
            if (status) {
                queryObject = Object.assign(Object.assign({}, queryObject), { status });
            }
            let sortObject = { createdAt: -1 };
            if (sort) {
                const sortList = sort.split(",");
                sortList.forEach((val) => {
                    const order = val.trim().startsWith("-") ? -1 : 1;
                    const field = val.trim().startsWith("-")
                        ? val.trim().substring(1)
                        : val.trim();
                    sortObject[field] = order;
                });
            }
            const pipeline = [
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
                        status: 1,
                    },
                },
            ];
            const riders = yield this.rider.aggregate(pipeline);
            return riders;
        });
    }
    updateRiderStatus(riderId, suspended = false) {
        return __awaiter(this, void 0, void 0, function* () {
            const rider = yield this.rider.findById(riderId);
            if (!rider)
                library_1.sendError.notfoundError("We did not find that rider in our records.");
            rider.status = suspended === true ? "suspended" : "active";
            yield rider.save();
            return rider;
        });
    }
    /**
     * Fetch all companies and their registered riders.
     * @param {Object} query - Query parameters for sorting, pagination, and filtering.
     * @returns {Promise<Object[]>} - List of companies with their riders.
     */
    getAllCompaniesWithRiders(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const { sort, page = 1, limit = 10 } = query;
            if (page < 1 || limit < 1) {
                throw new Error("'limit' or 'page' query params must be positive numbers");
            }
            const skip = (page - 1) * limit;
            // Sorting logic for companies
            let sortObject = { createdAt: -1 }; // Default: sort by creation date descending
            if (sort) {
                const sortList = sort.split(",").map((val) => {
                    const order = val.startsWith("-") ? -1 : 1;
                    const field = val.startsWith("-") ? val.substring(1) : val;
                    return { [field]: order };
                });
                sortObject = sortList.reduce((acc, cur) => (Object.assign(Object.assign({}, acc), cur)), {});
            }
            // Aggregation pipeline for fetching companies and their riders
            const pipeline = [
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
            return yield this.companyAccModel.aggregate(pipeline);
        });
    }
}
exports.CompanyAccService = CompanyAccService;
/**
 * Service handles direct company-account-related database queries
 * @instance {CompanyAccService}
 */
exports.companyAccService = new CompanyAccService();
//# sourceMappingURL=index.js.map
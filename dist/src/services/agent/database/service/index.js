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
exports.agentService = exports.AgentService = void 0;
const model_1 = require("../model");
const library_1 = require("../../../../library");
class AgentService {
    constructor() {
        this.db = "Agent";
        /** Updates agent password
         * @returns Agent Document
         */
        this.resetPassword = (data) => __awaiter(this, void 0, void 0, function* () {
            const foundAgent = yield this.agentModel.findById(data === null || data === void 0 ? void 0 : data.agentId);
            if (!foundAgent)
                (0, library_1.reject)();
            foundAgent.password = data.new_password;
            yield foundAgent.save();
            return foundAgent;
        });
        /** Updates agent password
         * @returns Agent Document */
        this.updatePassword = (agentId, data) => __awaiter(this, void 0, void 0, function* () {
            const foundAgent = yield this.agentModel.findById(agentId);
            if (!foundAgent)
                library_1.sendError.notfoundError("We could not find that agent in our database");
            const oldPasswordIsValid = yield foundAgent.verifyPassword(data.old_password);
            if (!oldPasswordIsValid)
                library_1.sendError.BadRequestError("Current password is incorrect");
            foundAgent.password = data.new_password;
            yield foundAgent.save();
            return foundAgent;
        });
        /** Updates agent address
         * @returns Agent Document */
        this.updateAddress = (userId, data) => __awaiter(this, void 0, void 0, function* () {
            const foundAgent = yield this.agentModel.findById(userId);
            if (!foundAgent)
                library_1.sendError.notfoundError("We could not find that Agent in our database");
            foundAgent.addresses = data;
            foundAgent.defaultAddress = false;
            yield foundAgent.save();
            return foundAgent;
        });
        this.agentModel = model_1.Agent;
    }
    /** Creates and returns a new agent document */
    createAccount(data, admin) {
        return __awaiter(this, void 0, void 0, function* () {
            // step 1: check for duplicate account
            const accountExists = yield this.agentModel.findOne({
                email: data === null || data === void 0 ? void 0 : data.email,
            });
            if (accountExists)
                library_1.sendError.duplicateRequestError("Email already in use. Please log in, or try again.");
            // step 2: create a new agent
            const agent = yield this.agentModel.create(Object.assign(Object.assign({}, data), { admin: admin === null || admin === void 0 ? void 0 : admin._id }));
            return agent;
        });
    }
    /** Authenticates agent email */
    authenticateEmail(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const foundAgent = yield this.findByEmail(data === null || data === void 0 ? void 0 : data.email);
            if ((data === null || data === void 0 ? void 0 : data.verification_code.toString()) !== (data === null || data === void 0 ? void 0 : data.code.toString()))
                library_1.sendError.BadRequestError("Oops! That code was not a match, try again.");
            foundAgent.verified_email = true;
            yield foundAgent.save();
            return foundAgent;
        });
    }
    /**
     * @note Authentication is the process of *verifying* the **identity** of the client making a request to the server. This `function` therefore is for validating the provided `data` against the database.
     * @param data *{ email, password }*
     * @returns Agent Document
     */
    authenticate({ email, password, }) {
        return __awaiter(this, void 0, void 0, function* () {
            const foundAgent = yield this.agentModel.findOne({ email });
            if (!foundAgent)
                library_1.sendError.unauthorizationError(`Invalid email or password!`);
            const passwordIsValid = yield foundAgent.verifyPassword(password);
            if (!passwordIsValid)
                library_1.sendError.unauthorizationError(`Invalid email or password!`);
            return foundAgent;
        });
    }
    /** Finds a agent OR account by their email address */
    findByEmail(email) {
        return __awaiter(this, void 0, void 0, function* () {
            const foundAgent = yield this.agentModel.findOne({ email });
            if (!foundAgent)
                library_1.sendError.notfoundError("Sorry, we could not find this agent in our database.");
            return foundAgent;
        });
    }
    getAgent(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            const rider = yield this.agentModel
                .findById(userId)
                .select("first_name last_name email phone avatarUrl bio");
            if (!rider)
                library_1.sendError.notfoundError("We did not find that rider in our records.");
            return rider;
        });
    }
    /** Verifies code for request to reset forgotten password
     * @returns access token */
    verifyPasswordResetCode(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const foundAgent = yield this.findByEmail(data.email);
            if (data.password_reset_code.toString() !== data.code.toString())
                library_1.sendError.BadRequestError("Oops! That code was not a match, try again.");
            if (Date.now() > data.expiresAt)
                library_1.sendError.BadRequestError("Sorry, that code expired. Try again.");
            return foundAgent.createAccessToken();
        });
    }
    /** Finds a aent OR account by their id */
    findByAgentId(agentId) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.agentModel.findById(agentId);
        });
    }
    ;
    /**
    * Fetch all Agent.
    * @param {Object} query - Query parameters for sorting, pagination, and filtering.
    * @returns {Promise<Object[]>} - List of Agent.
    */
    getAllAgent(query) {
        return __awaiter(this, void 0, void 0, function* () {
            const { sort, page = 1, limit = 10 } = query;
            if (page < 1 || limit < 1) {
                throw new Error("'limit' or 'page' query params must be positive numbers");
            }
            const skip = (page - 1) * limit;
            // Sorting logic for Agent
            let sortObject = { createdAt: -1 }; // Default: sort by creation date descending
            if (sort) {
                const sortList = sort.split(",").map((val) => {
                    const order = val.startsWith("-") ? -1 : 1;
                    const field = val.startsWith("-") ? val.substring(1) : val;
                    return { [field]: order };
                });
                sortObject = sortList.reduce((acc, cur) => (Object.assign(Object.assign({}, acc), cur)), {});
            }
            // Aggregation pipeline for fetching admin
            const pipeline = [
                {
                    $project: {
                        first_name: 1,
                        last_name: 1,
                        email: 1,
                        phone: 1,
                        state_of_residence: 1,
                        defaultAddress: 1,
                        status: 1,
                        account_type: 1,
                    },
                },
                { $sort: sortObject },
                { $skip: skip },
                { $limit: limit },
            ];
            return yield this.agentModel.aggregate(pipeline);
        });
    }
}
exports.AgentService = AgentService;
/**
 * Service handles direct company-account-related database queries
 * @instance {AgentService}
 */
exports.agentService = new AgentService();
//# sourceMappingURL=index.js.map
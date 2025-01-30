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
exports.authenticator = void 0;
const library_1 = require("../../library");
const config_1 = require("../../config");
const database_1 = require("../../services/users/database");
const database_2 = require("../../services/rider/database");
const database_3 = require("../../services/company/database");
/**
 * Verify if user has correct access to resources that they try to access.
 *
 * The middleware checks if there is an access token present in the headers of their request, that must also start with "Bearer " keyword.
 *
 * This is especially used when requested resources are unique to indiviual users i.e Users will be allowed to retrieve only data or resources that they create.
 * @yields If verification is successful, it assigns a `userId`, `account_type`, and `roles` value to the `req.user` object
 */
const authenticator = (req, _, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, error } = (0, library_1.verifyAuthorization)(req);
    if (error)
        library_1.sendError.unauthorizationError(error);
    const { userId, account_type, roles } = data;
    if (!userId)
        library_1.sendError.unauthorizationError();
    (0, library_1.validateObjectId)(userId);
    req.user = {
        userId: userId,
        account_type: account_type,
        roles: roles,
    };
    if (account_type === config_1.accounts.ADMIN ||
        account_type === config_1.accounts.PERSONAL ||
        account_type === config_1.accounts.AGENT ||
        account_type === config_1.accounts.VENDOR) {
        const user = yield database_1.User.findById(userId);
        if (!user)
            (0, library_1.reject)();
        req.session = Object.assign(Object.assign({}, req.session), { user });
    }
    else if (account_type === config_1.accounts.RIDER) {
        const rider = yield database_2.Rider.findById(userId);
        if (!rider)
            (0, library_1.reject)();
        req.session = Object.assign(Object.assign({}, req.session), { rider });
    }
    else if (account_type === config_1.accounts.COMPANY) {
        const company = yield database_3.CompanyAccount.findById(userId);
        if (!company)
            (0, library_1.reject)();
        req.session = Object.assign(Object.assign({}, req.session), { company });
    }
    else {
        library_1.sendError.unauthorizationError("Unsupported account type!");
    }
    next();
});
exports.authenticator = authenticator;
//# sourceMappingURL=authenticator.js.map
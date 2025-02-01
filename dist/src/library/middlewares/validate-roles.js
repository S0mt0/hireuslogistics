"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateRoles = void 0;
const errors_1 = require("../../library/errors");
const validateRoles = (allowedRoles, options) => (req, _, next) => {
    var _a;
    const roles = (_a = req.user) === null || _a === void 0 ? void 0 : _a.roles;
    if (!roles || !(roles === null || roles === void 0 ? void 0 : roles.length))
        errors_1.sendError.unauthorizationError((options === null || options === void 0 ? void 0 : options.message) ||
            "You don't have enough permissions to access this route.");
    const isAllowed = allowedRoles
        .map((role) => roles.includes(role))
        .some((val) => val === true);
    if (!isAllowed) {
        errors_1.sendError.unauthorizationError((options === null || options === void 0 ? void 0 : options.message) ||
            "You don't have enough permissions to access this route.");
    }
    next();
};
exports.validateRoles = validateRoles;
//# sourceMappingURL=validate-roles.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateProfilePayload = void 0;
const errors_1 = require("../../library/errors");
/**
 * This middleware validates ***request body*** (ie payload) against the provided *Joi* ***ObjectSchema*** representing the required payload structure and types. If `payload` passes validation, its validated values are then spread into `req.body` after which control is passed to the respective `controller` or `handler` from where these sanitized/validated request `payload` can be accessed for further operations.
 * @param {ObjectSchema} fieldsSchema
 * @param {ObjectSchema} fileSchema (optional)
 */
const validateProfilePayload = (fieldsSchema, fileSchema) => (req, _, next) => {
    let payload = req.body;
    if (payload === null || payload === void 0 ? void 0 : payload.phone) {
        payload = Object.assign(Object.assign({}, payload), { phone: JSON.parse(payload.phone) });
    }
    if (payload === null || payload === void 0 ? void 0 : payload.contact) {
        payload = Object.assign(Object.assign({}, payload), { contact: JSON.parse(payload === null || payload === void 0 ? void 0 : payload.contact) });
    }
    const { error, value } = fieldsSchema.validate(payload);
    if (error)
        errors_1.sendError.BadRequestError(error.message);
    req.body = Object.assign(Object.assign({}, payload), value);
    if (fileSchema) {
        const { error, value: files } = fileSchema.validate(req.files);
        if (error)
            errors_1.sendError.BadRequestError(error.message);
        req.files = Object.assign(Object.assign({}, req.files), files);
    }
    next();
};
exports.validateProfilePayload = validateProfilePayload;
//# sourceMappingURL=validate-profile-payload.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = void 0;
const errors_1 = require("../../library/errors");
/**
 * This middleware validates ***request body*** (ie payload) against the provided *Joi* ***ObjectSchema*** representing the required payload structure and types. If `payload` passes validation, its validated values are then spread into `req.body` after which control is passed to the respective `controller` or `handler` from where these sanitized/validated request `payload` can be accessed for further operations.
 * @param {ObjectSchema} fieldsSchema
 * @param {ObjectSchema} fileSchema (optional)
 */
const validate = (fieldsSchema, fileSchema) => (req, _, next) => {
    let payload = req.body;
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
exports.validate = validate;
//# sourceMappingURL=validator.js.map
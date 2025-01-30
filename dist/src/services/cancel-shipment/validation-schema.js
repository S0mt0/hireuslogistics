"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CancellationReasonSchema = void 0;
const joi_1 = __importDefault(require("joi"));
/** Joi Validation Schema for shipment cancellation reasons data */
exports.CancellationReasonSchema = joi_1.default.object({
    reason: joi_1.default.string().required(),
    other_reasons: joi_1.default.when("reason", {
        is: "others",
        then: joi_1.default.string().trim().required(),
        otherwise: joi_1.default.string().trim().optional(),
    }).required(),
    shipment: joi_1.default.string().trim().required(),
}).required();
//# sourceMappingURL=validation-schema.js.map
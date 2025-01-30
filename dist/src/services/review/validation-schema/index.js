"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReviewRiderDataSchema = void 0;
const joi_1 = __importDefault(require("joi"));
/** Joi Validation Schema for review data */
exports.ReviewRiderDataSchema = joi_1.default.object({
    rating: joi_1.default.number().min(0).max(5).required(),
    description: joi_1.default.string().required(),
    shipment: joi_1.default.string().required(),
}).required();
//# sourceMappingURL=index.js.map
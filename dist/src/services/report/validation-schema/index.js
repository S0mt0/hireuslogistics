"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportRiderDataSchema = void 0;
const joi_1 = __importDefault(require("joi"));
/** Joi Validation Schema for a report data */
exports.ReportRiderDataSchema = joi_1.default.object({
    message: joi_1.default.string().trim().min(10).required(),
    riderId: joi_1.default.string().required(),
}).required();
//# sourceMappingURL=index.js.map
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CancellationReasonSchema = exports.PackageCategorySchema = exports.BusinessCategorySchema = void 0;
const joi_1 = __importDefault(require("joi"));
/** Joi Validation Schema for new business category data */
exports.BusinessCategorySchema = joi_1.default.object({
    business_categories: joi_1.default.array()
        .items(joi_1.default.string().trim().required())
        .required(),
}).required();
/** Joi Validation Schema for new package category data */
exports.PackageCategorySchema = joi_1.default.object({
    package_categories: joi_1.default.array()
        .items(joi_1.default.string().trim().required())
        .required(),
}).required();
/** Joi Validation Schema for shipment cancellation reasons */
exports.CancellationReasonSchema = joi_1.default.object({
    cancellation_reasons: joi_1.default.array()
        .items(joi_1.default.string().trim().required())
        .required(),
}).required();
//# sourceMappingURL=index.js.map
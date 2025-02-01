"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CoordinatesSchema = void 0;
const joi_1 = __importDefault(require("joi"));
exports.CoordinatesSchema = joi_1.default.object({
    dropoff_location: joi_1.default.object({
        latitude: joi_1.default.number().required(),
        longitude: joi_1.default.number().required(),
    }).required(),
    pickup_location: joi_1.default.object({
        latitude: joi_1.default.number().required(),
        longitude: joi_1.default.number().required(),
    }).required(),
}).required();
//# sourceMappingURL=validation-schema.js.map
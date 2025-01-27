"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppList = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const library_1 = require("../../../../library");
const categoriesSchema = new mongoose_1.default.Schema({
    business_categories: [{ type: String, lowercase: true, trim: true }],
    package_categories: [{ type: String, lowercase: true, trim: true }],
    cancellation_reasons: [{ type: String, lowercase: true, trim: true }],
}, {
    toObject: (0, library_1.transformSchema)(["_id"]),
    toJSON: (0, library_1.transformSchema)(["_id"]),
});
exports.AppList = mongoose_1.default.model("App-List", categoriesSchema);
//# sourceMappingURL=index.js.map
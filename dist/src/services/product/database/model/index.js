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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Product = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const library_1 = require("../../../../library");
const productSchema = new mongoose_1.default.Schema({
    name: { type: String, required: [true, "Specify name of the product"] },
    units: {
        type: Number,
        required: [true, "Specify how many units of the product is available"],
    },
    price: {
        value: {
            type: Number,
            required: [true, "Specify a unit price of product"],
        },
        currency: {
            type: String,
            required: [true, "Specify a currency"],
        },
    },
    coverPhotoUrl: String,
    photos: [String],
    available: {
        type: Boolean,
        default: false,
    },
    description: {
        type: String,
        trim: true,
        required: [true, "Description of product is required"],
    },
    vendor: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
        autopopulate: { select: "fullName email phone avatar" },
    },
}, {
    timestamps: true,
    toObject: (0, library_1.transformSchema)(["belongsTo"]),
    toJSON: (0, library_1.transformSchema)(["belongsTo"]),
});
// Apply autopopulate plugin only if "user" model is registered
if ((0, library_1.isModelRegistered)("User")) {
    productSchema.plugin(require("mongoose-autopopulate"));
}
// Schema statics
productSchema.statics.findAllByVendor = function (vendor) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield this.find({ vendor });
    });
};
exports.Product = mongoose_1.default.model("Product", productSchema);
//# sourceMappingURL=index.js.map
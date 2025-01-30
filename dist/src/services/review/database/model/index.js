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
exports.Review = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const library_1 = require("../../../../library");
const reviewSchema = new mongoose_1.default.Schema({
    rating: {
        type: Number,
        required: [true, "Leave a rating between 0 and 5"],
        max: [5, "Rating must not exceed 5"],
        min: [0, "Rating must not be less than 0"],
    },
    riderId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "Rider",
    },
    description: {
        type: String,
        trim: true,
        required: [true, "A review message is required"],
    },
    reviewedBy: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
        autopopulate: {
            select: "first_name last_name email phone avatarUrl -_id",
        },
    },
    shipmentId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "Shipment",
    },
}, {
    timestamps: true,
    toObject: (0, library_1.transformSchema)(["shipmentId"]),
    toJSON: (0, library_1.transformSchema)(["shipmentId"]),
});
// plugin
reviewSchema.plugin(require("mongoose-autopopulate"));
// Schema statics
reviewSchema.statics.findAllByRating = function (rating) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield this.find({ rating });
    });
};
exports.Review = mongoose_1.default.model("Review", reviewSchema);
//# sourceMappingURL=index.js.map
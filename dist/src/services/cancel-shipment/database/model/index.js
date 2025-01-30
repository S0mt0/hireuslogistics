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
exports.CancellationReason = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const library_1 = require("../../../../library");
const cancellationReasonSchema = new mongoose_1.default.Schema({
    reason: {
        type: String,
        // enum: cancellationReasons,
        required: true,
    },
    other_reasons: {
        type: String,
    },
    shipmentId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "Shipment",
    },
}, {
    timestamps: true,
    toObject: (0, library_1.transformSchema)(),
    toJSON: (0, library_1.transformSchema)(),
});
// Schema statics
cancellationReasonSchema.statics.findByReason = function (reason) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield this.find({ reason });
    });
};
exports.CancellationReason = mongoose_1.default.model("Cancellation-Reason", cancellationReasonSchema);
//# sourceMappingURL=index.js.map
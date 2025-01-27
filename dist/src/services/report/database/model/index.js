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
exports.Report = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const library_1 = require("../../../../library");
const reportSchema = new mongoose_1.default.Schema({
    message: {
        type: String,
        trim: true,
        required: [true, "A report message is required"],
    },
    reportedBy: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "Rider",
        autopopulate: { select: "first_name last_name email phone avatarUrl" },
    },
    riderId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "Rider",
        autopopulate: { select: "first_name last_name email phone avatarUrl" },
    },
}, {
    timestamps: true,
    toObject: (0, library_1.transformSchema)(),
    toJSON: (0, library_1.transformSchema)(),
});
reportSchema.plugin(require("mongoose-autopopulate"));
reportSchema.statics.findAllByRider = function (rider) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield this.find({ rider });
    });
};
exports.Report = mongoose_1.default.model("Report", reportSchema);
//# sourceMappingURL=index.js.map
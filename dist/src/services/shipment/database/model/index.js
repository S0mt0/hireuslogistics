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
exports.Shipment = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const validator_1 = require("validator");
const countries_list_1 = require("countries-list");
const library_1 = require("../../../../library");
const shipmentSchema = new mongoose_1.default.Schema({
    createdBy: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
    },
    estimatedDeliveryDuration: String,
    reviewed: {
        type: Boolean,
        default: false,
    },
    status: {
        type: String,
        enum: {
            values: library_1.allowedShipmentStati,
        },
        default: "pending",
    },
    currency: {
        type: String,
        default: (0, countries_list_1.getCountryData)("NG").currency[0],
    },
    payment: {
        payer: {
            type: String,
            enum: { values: ["sender", "receiver"] },
            default: "sender",
        },
        method: {
            type: String,
            enum: {
                values: library_1.allowedPaymentMethods,
                message: "{VALUE} is not a supported payment method",
            },
            default: "bank transfer",
        },
    },
    sender: {
        name: {
            type: String,
            trim: true,
            required: [true, "Name of sender is required"],
        },
        phone: {
            type: String,
            trim: true,
            required: [true, "A valid phone number is required"],
        },
        email: {
            type: String,
            trim: true,
            validate: [validator_1.isEmail, "Provide a valid email address"],
        },
    },
    receiver: {
        name: {
            type: String,
            trim: true,
            required: [true, "Name of sender is required"],
        },
        phone: {
            type: String,
            trim: true,
            required: [true, "A valid phone number is required"],
        },
        email: {
            type: String,
            trim: true,
            validate: [validator_1.isEmail, "Provide a valid email address"],
        },
    },
    description: {
        type: String,
        trim: true,
        required: [true, "A brief description of the package is required"],
    },
    tracking_number: {
        type: String,
        unique: true,
        minlength: 10,
    },
    shipment_cost: Number,
    acceptedAt: Date,
    estimatedDeliveryTime: Date,
    travelTimeMetadata: {
        riderToPickup: {
            text: String,
            value: Number,
        },
        pickupToDropoff: {
            text: String,
            value: Number,
        },
        totalDuration: {
            text: String,
            value: Number,
        },
    },
    deliveredAt: Date,
    cancelledAt: Date,
    rider: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "Rider",
    },
    dropoff_location: {
        location: {
            type: { type: String, default: "Point" },
            coordinates: {
                type: [Number],
                default: function () {
                    return [
                        this.dropoff_location.longitude,
                        this.dropoff_location.latitude,
                    ];
                },
            },
        },
        longitude: {
            type: Number,
            required: [true, "Longitude is required"],
        },
        latitude: {
            type: Number,
            required: [true, "Latitude is required"],
        },
        address_text: {
            type: String,
            trim: true,
        },
        country: {
            type: String,
            trim: true,
            required: [true, "Country is required"],
        },
        state: {
            type: String,
            required: [true, "State of residence is required"],
            trim: true,
        },
    },
    pickup_location: {
        location: {
            type: { type: String, default: "Point" },
            coordinates: {
                type: [Number],
                default: function () {
                    return [
                        this.pickup_location.longitude,
                        this.pickup_location.latitude,
                    ];
                },
            },
        },
        longitude: {
            type: Number,
            required: [true, "Longitude is required"],
        },
        latitude: {
            type: Number,
            required: [true, "Latitude is required"],
        },
        address_text: {
            type: String,
            trim: true,
        },
        country: {
            type: String,
            trim: true,
            required: [true, "Country is required"],
        },
        state: {
            type: String,
            required: [true, "State of residence is required"],
            trim: true,
        },
    },
    package_category: String,
    other_category: {
        type: String,
        trim: true,
    },
    terms_of_service: {
        type: Boolean,
        default: false,
    },
    isCommissionPaid: {
        type: Boolean,
        default: false,
    },
    commission: {
        type: Number,
        default: 0,
    },
    deliveryType: {
        type: String,
        enum: ["standard", "express"],
        default: "standard", // Default to standard delivery
        // required: false
    }
}, {
    timestamps: true,
    toObject: (0, library_1.transformSchema)([
        "terms_of_service",
        "createdBy",
        "isCommissionPaid",
        "dropoff_location.location",
        "pickup_location.location",
    ]),
    toJSON: (0, library_1.transformSchema)([
        "terms_of_service",
        "createdBy",
        "isCommissionPaid",
        "dropoff_location.location",
        "pickup_location.location",
    ]),
});
// Plugins
shipmentSchema.plugin(require("mongoose-autopopulate"));
// Middlewares
shipmentSchema.pre("save", function () {
    if (this.isModified(["pickup_location.longitude", "pickup_location.latitude"])) {
        this.pickup_location.location.coordinates = [
            this.pickup_location.longitude,
            this.pickup_location.latitude,
        ];
    }
    if (this.isModified(["dropoff_location.longitude", "dropoff_location.latitude"])) {
        this.dropoff_location.location.coordinates = [
            this.dropoff_location.longitude,
            this.dropoff_location.latitude,
        ];
    }
});
// Indexing the doc for quick fetch
shipmentSchema.index({ "pickup_location.location": "2dsphere", status: 1 });
shipmentSchema.index({ tracking_number: 1 });
shipmentSchema.index({ createdBy: 1 });
// Schema statics
shipmentSchema.statics.findByCreator = function (createdBy) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield this.find({ createdBy });
    });
};
exports.Shipment = mongoose_1.default.model("Shipment", shipmentSchema);
//# sourceMappingURL=index.js.map
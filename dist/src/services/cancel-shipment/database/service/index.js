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
Object.defineProperty(exports, "__esModule", { value: true });
exports.cancellationReasonService = exports.CancellationReasonService = void 0;
const model_1 = require("../model");
const library_1 = require("../../../../library");
const model_2 = require("../../../shipment/database/model");
/** CancellationReason Service Class. */
class CancellationReasonService {
    constructor() {
        this.db = "CancellationReason";
        this.reasonModel = model_1.CancellationReason;
        this.shipmentModel = model_2.Shipment;
    }
    /** Adds a shipment cancellation reason document to the database */
    addReason({ data, userId }) {
        return __awaiter(this, void 0, void 0, function* () {
            const shipment = yield this.shipmentModel.findOne({
                _id: data.shipmentId,
                createdBy: userId,
            });
            if (!shipment)
                library_1.sendError.notfoundError("Shipment not found");
            if (shipment.status === "cancelled")
                library_1.sendError.duplicateRequestError("This shipment has already been cancelled");
            const reason = yield this.reasonModel.create(data);
            // update shipment's intrinsic properties
            shipment.status = "cancelled";
            shipment.rider = null;
            const now = Date.now();
            shipment.cancelledAt = new Date(now);
            yield shipment.save();
            return { reason, shipment };
        });
    }
}
exports.CancellationReasonService = CancellationReasonService;
/** Instance of the CancellationReasonService class used to handle cancellationReason-related database queries */
exports.cancellationReasonService = new CancellationReasonService();
//# sourceMappingURL=index.js.map
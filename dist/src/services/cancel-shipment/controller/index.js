"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.controller = exports.CancelShipmentController = void 0;
const service_1 = require("../database/service");
class CancelShipmentController {
    constructor() {
        this.service = service_1.cancellationReasonService;
    }
}
exports.CancelShipmentController = CancelShipmentController;
/** Class containing all the handlers for cancelling a shipment */
exports.controller = new CancelShipmentController();
//# sourceMappingURL=index.js.map
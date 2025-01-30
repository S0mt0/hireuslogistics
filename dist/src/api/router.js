"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const http_status_codes_1 = require("http-status-codes");
const index_routes_1 = __importDefault(require("../services/shipment/routes/index.routes"));
const index_routes_2 = __importDefault(require("../services/cancel-shipment/routes/index.routes"));
const index_routes_3 = __importDefault(require("../services/report/routes/index.routes"));
const index_routes_4 = __importDefault(require("../services/auth/routes/index.routes"));
const index_routes_5 = __importDefault(require("../services/users/routes/index.routes"));
const index_routes_6 = __importDefault(require("../services/agent/routes/index.routes"));
const index_routes_7 = __importDefault(require("../services/company/routes/index.routes"));
const index_routes_8 = __importDefault(require("../services/admin/routes/index.routes"));
const index_routes_9 = __importDefault(require("../services/rider/routes/index.routes"));
const admin_routes_1 = __importDefault(require("../services/app-lists/routes/admin.routes"));
const index_routes_10 = __importDefault(require("../routes/subscription/index.routes"));
const index_routes_11 = __importDefault(require("../routes/shipment/index.routes"));
const router = (0, express_1.Router)();
/** App router.
 * @returns all the routes for the entire app */
exports.default = () => {
    /** auth routes */
    (0, index_routes_4.default)(router);
    /** rider routes */
    (0, index_routes_9.default)(router);
    (0, index_routes_11.default)(router);
    /** agent routes */
    (0, index_routes_6.default)(router);
    (0, index_routes_10.default)(router);
    /** user routes */
    (0, index_routes_5.default)(router);
    /** company routes */
    (0, index_routes_7.default)(router);
    /** shipment routes */
    (0, index_routes_1.default)(router);
    /** cancel shipment routes */
    (0, index_routes_2.default)(router);
    /** report rider routes */
    (0, index_routes_3.default)(router);
    /** admin routes */
    (0, index_routes_8.default)(router);
    (0, admin_routes_1.default)(router);
    /** Catch all route handler */
    router.use((_, res) => {
        return res.status(http_status_codes_1.StatusCodes.NOT_FOUND).send({
            message: "The requested route does not exist, please try again.",
        });
    });
    return router;
};
//# sourceMappingURL=router.js.map
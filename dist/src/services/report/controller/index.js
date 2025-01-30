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
exports.controller = exports.ReportController = void 0;
const http_status_codes_1 = require("http-status-codes");
const service_1 = require("../database/service");
class ReportController {
    constructor() {
        /**
         * Handles reporting a rider
         * @route {POST} /api/v1/reports
         * @access protected
         */
        this.reportRider = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { userId } = req.user;
            const data = Object.assign(Object.assign({}, req.body), { reportedBy: userId });
            const report = yield this.service.addReport(data);
            return res.status(http_status_codes_1.StatusCodes.CREATED).json({
                success: true,
                message: "Thank you for submitting your report to us.",
                data: { report },
            });
        });
        this.service = service_1.reportService;
    }
}
exports.ReportController = ReportController;
/** Class containing all report-rider handlers */
exports.controller = new ReportController();
//# sourceMappingURL=index.js.map
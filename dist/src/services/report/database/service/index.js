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
exports.reportService = exports.ReportService = void 0;
const library_1 = require("../../../../library");
const model_1 = require("../model");
/** Report Service Class. */
class ReportService {
    constructor() {
        this.libName = "Report";
        this.reportModel = model_1.Report;
    }
    addReport(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const reportExists = yield this.reportModel.findOne(data);
            if (reportExists)
                library_1.sendError.duplicateRequestError("We already received this exact report from you. We will look into it shortly.");
            const report = yield this.reportModel.create(data);
            return report;
        });
    }
}
exports.ReportService = ReportService;
/** Instance of the ReportService class used to handle report-related database queries */
exports.reportService = new ReportService();
//# sourceMappingURL=index.js.map
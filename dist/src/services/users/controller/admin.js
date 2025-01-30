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
exports.AdminController = void 0;
const http_status_codes_1 = require("http-status-codes");
const library_1 = require("./../../../library");
const service_1 = require("../database/service");
const model_1 = require("../database/model");
const config_1 = require("../../../config");
class AdminController {
    constructor() {
        this.db = "User";
        this.logout = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { refresh_token } = req.cookies;
            if (!refresh_token) {
                return res.sendStatus(http_status_codes_1.StatusCodes.NO_CONTENT);
            }
            // Is refresh_token in db?
            const session = yield this.model.findOne({ refresh_token });
            if (!session) {
                // If no valid session was found, clear cookies for whatever session is active
                res.clearCookie("refresh_token");
                return res.sendStatus(http_status_codes_1.StatusCodes.NO_CONTENT);
            }
            session.refresh_token = "";
            yield session.save();
            res.clearCookie("refresh_token", {
                secure: true,
                httpOnly: true,
                sameSite: "none",
            });
            return res.sendStatus(http_status_codes_1.StatusCodes.NO_CONTENT);
        });
        this.refreshToken = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { refresh_token } = req.cookies;
            if (!refresh_token)
                library_1.sendError.unauthorizationError("Hey champ! Your session expired, please login again.");
            const session = yield this.model.findOne({ refresh_token });
            if (!session)
                library_1.sendError.unauthorizationError("Hey champ! Your session expired, please login again.");
            const accessToken = session.createAccessToken(config_1.timeIn.minutes[5]);
            res.setHeader("Authorization", accessToken);
            return res
                .status(http_status_codes_1.StatusCodes.OK)
                .json({ success: true, data: { user: session } });
        });
        this.service = service_1.userService;
        this.model = model_1.User;
    }
}
exports.AdminController = AdminController;
//# sourceMappingURL=admin.js.map
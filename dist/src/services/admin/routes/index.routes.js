"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const controller_1 = require("../controller");
// import { authenticator, validate, validateRoles } from "../../../library";
/**  Admin Services */
exports.default = (router) => {
    /* ************* ADMIN ROUTES ************* */
    // Log out route
    router.post("/a/sign-out", controller_1.adminController.logout);
    // refresh token route
    router.get("/a/refresh-token", controller_1.adminController.refreshToken);
    // get company and their riders routes
};
//# sourceMappingURL=index.routes.js.map
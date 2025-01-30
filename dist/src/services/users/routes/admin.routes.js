"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// import { authenticator, validate, validateRoles } from "../../../library";
// import * as _ from "../validation-schema";
const controller_1 = require("../controller");
/**  Auth Services */
exports.default = (router) => {
    /* ************* ADMIN ROUTES ************* */
    // Log out route
    router.post("/a/sign-out", controller_1.controller.logout);
    // refresh token route
    router.get("/a/refresh-token", controller_1.controller.refreshToken);
};
//# sourceMappingURL=admin.routes.js.map
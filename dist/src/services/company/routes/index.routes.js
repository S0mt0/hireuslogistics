"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
const library_1 = require("../../../library");
const _ = __importStar(require("../validation-schema"));
const controller_1 = require("../controller");
/**  Rider Services */
exports.default = (router) => {
    /*********** UPDATES **********/
    router
        .route("/c/profile")
        .get(library_1.authenticator, (0, library_1.validateRoles)(["company"], {
        message: "This route is exclusive to company accounts🏢🏢🏢",
    }), controller_1.controller.getProfile)
        .patch(library_1.authenticator, (0, library_1.validateRoles)(["company"], {
        message: "This route is exclusive to company accounts🏢🏢🏢",
    }), (0, library_1.validateProfilePayload)(_.ProfileUpdateDataSchema, _.ProfileAvatarSchema), controller_1.controller.updateProfile);
    // Update Password
    router.patch("/c/update-password", library_1.authenticator, (0, library_1.validateRoles)(["company"], {
        message: "This route is exclusive to company accounts🏢🏢🏢",
    }), (0, library_1.validate)(_.UpdatePasswordSchema), controller_1.controller.changePassword);
    router.get("/c/lookup-rider/:riderId", library_1.authenticator, (0, library_1.validateRoles)(["company"], {
        message: "This route is exclusive to company accounts🏢🏢🏢",
    }), controller_1.controller.lookupRider);
    router.post("/c/riders/stat/:riderId", library_1.authenticator, (0, library_1.validateRoles)(["company"], {
        message: "This route is exclusive to company accounts🏢🏢🏢",
    }), controller_1.controller.handleRiderStatus);
    router.get("/c/riders", library_1.authenticator, (0, library_1.validateRoles)(["company"], {
        message: "This route is exclusive to company accounts🏢🏢🏢",
    }), controller_1.controller.getRiders);
    /*********** ADMIN **********/
    router.get("/c/company-riders", library_1.authenticator, (0, library_1.validateRoles)(["admin", "user"], {
        message: "This route is exclusive to admin and users accounts🏢🏢🏢",
    }), controller_1.controller.fetchAllCompaniesWithRiders);
    // router.get(
    //   "/c/insight",
    //   authenticator,
    //   validateRoles(["company"], {
    //     message: "This route is exclusive to company accounts🏢🏢🏢",
    //   }),
    //   controller.lookupInsight
    // );
};
//# sourceMappingURL=index.routes.js.map
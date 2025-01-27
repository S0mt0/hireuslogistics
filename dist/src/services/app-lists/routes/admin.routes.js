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
/** App Lists Routes */
exports.default = (router) => {
    router.get("/app-lists", controller_1.controller.getAppList);
    router.use(library_1.authenticator, (0, library_1.validateRoles)(["x-admin", "editor"]));
    router
        .route("/app-lists/cr")
        .post((0, library_1.validate)(_.CancellationReasonSchema), controller_1.controller.createC_R)
        .delete((0, library_1.validate)(_.CancellationReasonSchema), controller_1.controller.removeC_R);
    router
        .route("/app-lists/business")
        .post((0, library_1.validate)(_.BusinessCategorySchema), controller_1.controller.createBizCategory)
        .delete((0, library_1.validate)(_.BusinessCategorySchema), controller_1.controller.removeBizCat);
    router
        .route("/app-lists/package")
        .post((0, library_1.validate)(_.PackageCategorySchema), controller_1.controller.createPackageCategory)
        .delete((0, library_1.validate)(_.PackageCategorySchema), controller_1.controller.removePackageCat);
};
//# sourceMappingURL=admin.routes.js.map
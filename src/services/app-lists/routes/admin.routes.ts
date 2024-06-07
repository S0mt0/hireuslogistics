import { Router } from "express";

import { authenticator, validate, validateRoles } from "../../../library";
import * as _ from "../validation-schema";
import { controller } from "../controller";

/** App Lists Routes */
export default (router: Router) => {
  router.get("/app-lists", controller.getAppList);

  router.use(authenticator, validateRoles(["super admin", "editor"]));

  router
    .route("/app-lists/cr")
    .post(validate(_.CancellationReasonSchema), controller.createC_R)
    .delete(validate(_.CancellationReasonSchema), controller.removeC_R);

  router
    .route("/app-lists/business")
    .post(validate(_.BusinessCategorySchema), controller.createBizCategory)
    .delete(validate(_.BusinessCategorySchema), controller.removeBizCat);

  router
    .route("/app-lists/package")
    .post(validate(_.PackageCategorySchema), controller.createPackageCategory)
    .delete(validate(_.PackageCategorySchema), controller.removePackageCat);
};

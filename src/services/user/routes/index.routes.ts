import { Router } from "express";

import { validate } from "../../../library";
import { UserRegistrationValidationSchema } from "../validation-schema";
import { userController } from "../controller";

/**
 * Unprotected routes for authentication.
 * @access public
 * @returns User Routes
 */
export default (router: Router) => {
  // sign-up route
  router.post(
    "/auth/sign-up",
    validate(UserRegistrationValidationSchema),
    userController.signUp
  );
};

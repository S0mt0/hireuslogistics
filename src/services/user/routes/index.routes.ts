import { Router } from "express";

import { validate } from "../../../library";
import {
  UserLoginDataValidationSchema,
  UserSignUpDataValidationSchema,
} from "../validation-schema";
import { userController } from "../controller";

/**
 * User registration and authentication routes
 * @access public
 * @returns User Routes
 */
export default (router: Router) => {
  // sign-up route
  router.post(
    "/auth/sign-up",
    validate(UserSignUpDataValidationSchema),
    userController.signUp
  );

  // login route
  router.post(
    "/auth/login",
    validate(UserLoginDataValidationSchema),
    userController.logIn
  );
};

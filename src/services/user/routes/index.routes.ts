import { Router, Response } from "express";

import { validate } from "../../../library";
import * as _ from "../validation-schema";
import { userController } from "../controller";
import { CustomRequest } from "../../../types";
import { cloudinary } from "../../../config";

/**
 * User registration and authentication routes
 * @returns User Routes
 */
export default (router: Router) => {
  // sign-up route
  router.post(
    "/auth/sign-up",
    validate(_.UserSignUpDataValidationSchema),
    userController.signUp
  );

  // verify email route
  router.post(
    "/auth/verify-email",
    validate(_.EmailVerificationDataValidationSchema),
    userController.verifyEmail
  );

  // login route
  router.post(
    "/auth/login",
    validate(_.UserLoginDataValidationSchema),
    userController.logIn
  );

  // forgot password route
  router.post(
    "/auth/forgot-password",
    validate(_.EmailDataValidationSchema),
    userController.resetPasswordRequest
  );

  // verify password-reset token route
  router.post(
    "/auth/verify-token",
    validate(_.VerifyPasswordRequestDataValidationSchema),
    userController.verifyPasswordResetToken
  );

  // resend password-reset token route
  router.get("/auth/resend-token", userController.resendPasswordResetToken);

  // resend verify-email token route
  router.get(
    "/auth/verify/resend-token",
    userController.resendVerifyEmailToken
  );

  // password-reset route
  router.patch(
    "/auth/reset-password",
    validate(_.NewPasswordRequestDataValidationSchema),
    userController.resetPassword
  );

  // password-reset route
  router.patch(
    "/upload",
    validate(_.UserImageFileValidationSchema),
    async (req: CustomRequest, res: Response) => {
      const _ = req.form;
      const result = await cloudinary.uploader.upload_large(_.path, {
        resource_type: "image",
        public_id: _.fileName, // Optional: Specify the desired public ID
        chunk_size: _.length, // Specify chunk size for large files
      });

      res.status(200).json({ data: result });
    }
  );
};

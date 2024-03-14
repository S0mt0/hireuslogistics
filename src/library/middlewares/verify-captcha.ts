import { StatusCodes as status } from "http-status-codes";
import { NextFunction, Response } from "express";
import fetch from "node-fetch";

import { CustomRequest } from "../../types";

export const verifyRecaptcha = async (
  req: CustomRequest,
  res: Response,
  next: NextFunction
) => {
  if (process.env.NODE_ENV === "production") {
    // captcha key
    const { RECAPTCHA_SERVER_KEY } = process.env;

    // check if capcha token is available
    if (!req.headers.grecaptcha) {
      return res.status(status.UNAUTHORIZED).json({
        status: false,
        message: "Please, provide a valid captcha token",
      });
    }

    // human key
    const humanKey = req.headers.grecaptcha;

    // Validate Human
    const isHuman = await fetch(
      "https://www.google.com/recaptcha/api/siteverify", // hcaptcha :: https://hcaptcha.com/siteverify
      {
        method: "post",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/x-www-form-urlencoded; charset=utf-8",
        },
        body: `secret=${RECAPTCHA_SERVER_KEY}&response=${humanKey}`,
      }
    )
      .then((res) => res.json())
      .then((json: any) => json?.success)
      .catch(() =>
        res.status(status.UNAUTHORIZED).json({
          status: false,
          message: "Unauthorized captcha token",
        })
      );

    if (humanKey === null || !isHuman) {
      return res.status(status.UNAUTHORIZED).json({
        status: false,
        message: "Unauthorized captcha token",
      });
    }

    // The code below will run only after the reCAPTCHA is succesfully validated.
    next();
  } else {
    // The code (next function) below will run only if in development environment
    next();
  }
};

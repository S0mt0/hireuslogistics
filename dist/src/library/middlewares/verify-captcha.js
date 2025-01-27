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
exports.verifyRecaptcha = void 0;
const errors_1 = require("../../library/errors");
const verifyRecaptcha = (req, _, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    if (process.env.NODE_ENV === "production") {
        // captcha key
        const { RECAPTCHA_SERVER_KEY } = process.env;
        // human key
        const humanKey = (_a = req.headers) === null || _a === void 0 ? void 0 : _a.grecaptcha;
        // check if captcha token is available
        if (!humanKey)
            errors_1.sendError.unauthenticatedError("Please, provide a valid captcha token");
        // Validate Human
        const isHuman = yield fetch("https://www.google.com/recaptcha/api/siteverify", // hcaptcha :: https://hcaptcha.com/siteverify
        {
            method: "post",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/x-www-form-urlencoded; charset=utf-8",
            },
            body: `secret=${RECAPTCHA_SERVER_KEY}&response=${humanKey}`,
        })
            .then((res) => res.json())
            .then((json) => json === null || json === void 0 ? void 0 : json.success)
            .catch(() => {
            errors_1.sendError.unauthorizationError("Invalid captcha token");
        });
        // The code below will run only after the reCAPTCHA is succesfully validated.
        next();
    }
    next();
});
exports.verifyRecaptcha = verifyRecaptcha;
//# sourceMappingURL=verify-captcha.js.map
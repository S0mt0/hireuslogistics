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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Email = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const nodemailer_express_handlebars_1 = __importDefault(require("nodemailer-express-handlebars"));
const nodemailer_html_to_text_1 = require("nodemailer-html-to-text");
const path_1 = __importDefault(require("path"));
const config_1 = require("../../config");
/**
 * Class containing methods for sending mail using several mailing services like nodemailer, and sendInBlue etc.
 */
class Email {
    constructor(sender = `${config_1.APP_NAME} <${config_1.envs.googleAuthUser}>`) {
        this.sender = sender;
        /**
         * Sends emails using nodemailer and gmail as mail service
         * @param payload [MailOptions]
         */
        this.viaNodemailer = (payload) => __awaiter(this, void 0, void 0, function* () {
            const { from, html, text, subject, attachments, to } = payload;
            const transporter = nodemailer_1.default.createTransport({
                service: "gmail",
                auth: {
                    user: config_1.envs.googleAuthUser,
                    pass: config_1.envs.googleAuthPassword,
                },
            });
            const mailOptions = {
                from: from || this.sender,
                to,
                subject,
                html,
                text,
                attachments,
            };
            return yield transporter.sendMail(mailOptions);
        });
        /**
         * Sends emails using nodemailer and gmail as mail service
         * @param payload [MailOptionsV2]
         */
        this.send = (payload) => __awaiter(this, void 0, void 0, function* () {
            const { from, subject, to, template, context } = payload;
            const transporter = nodemailer_1.default.createTransport({
                service: "gmail",
                auth: {
                    user: config_1.envs.googleAuthUser,
                    pass: config_1.envs.googleAuthPassword,
                },
            });
            const mailOptions = {
                from: from || this.sender,
                to,
                subject,
                template,
                context,
            };
            const options = {
                viewEngine: {
                    extname: ".handlebars",
                    partialsDir: this.viewPath,
                    defaultLayout: false,
                },
                viewPath: this.viewPath,
                extName: ".handlebars",
            };
            transporter.use("compile", (0, nodemailer_html_to_text_1.htmlToText)({ wordwrap: 130 }));
            transporter.use("compile", (0, nodemailer_express_handlebars_1.default)(options));
            return yield transporter.sendMail(mailOptions);
        });
        this.sender = sender;
        this.viewPath = path_1.default.join(__dirname, "..", "..", "views", "emails");
    }
}
exports.Email = Email;
//# sourceMappingURL=index.js.map
import nodemailer from "nodemailer";
import hbs, {
  NodemailerExpressHandlebarsOptions,
} from "nodemailer-express-handlebars";
import { htmlToText } from "nodemailer-html-to-text";
import path from "path";

import { MailOptions, MailOptionsV2 } from "../../types";
import { APP_NAME, envs } from "../../config";

/**
 * Class containing methods for sending mail using several mailing services like nodemailer, and sendInBlue etc.
 */
export class Email {
  private viewPath: string;

  constructor(private sender: string = `${APP_NAME} <${envs.googleAuthUser}>`) {
    this.sender = sender;
    this.viewPath = path.join(__dirname, "..", "..", "views", "emails");
  }

  /**
   * Sends emails using nodemailer and gmail as mail service
   * @param payload [MailOptions]
   */
  viaNodemailer = async (payload: MailOptions) => {
    const { from, html, text, subject, attachments, to } = payload;

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: envs.googleAuthUser,
        pass: envs.googleAuthPassword,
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

    return await transporter.sendMail(mailOptions);
  };

  /**
   * Sends emails using nodemailer and gmail as mail service
   * @param payload [MailOptionsV2]
   */
  send = async (payload: MailOptionsV2) => {
    const { from, subject, to, template, context } = payload;

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: envs.googleAuthUser,
        pass: envs.googleAuthPassword,
      },
    });

    const mailOptions: MailOptionsV2 = {
      from: from || this.sender,
      to,
      subject,
      template,
      context,
    };

    const options: NodemailerExpressHandlebarsOptions = {
      viewEngine: {
        extname: ".handlebars",
        partialsDir: this.viewPath,
        defaultLayout: false,
      },
      viewPath: this.viewPath,
      extName: ".handlebars",
    };

    transporter.use("compile", htmlToText({ wordwrap: 130 }));
    transporter.use("compile", hbs(options));

    return await transporter.sendMail(mailOptions);
  };
}

import fs from "fs";
import path from "path";
import Handlebars from "handlebars";
import moment from "moment";

type ResetMailPayload = {
  token?: string | number;
  username: string;
  platform: string;
};

export const emailVerificationTemplate = (
  username: string,
  code: number,
  subject?: string
) => {
  return {
    subject: subject || "Verify your account",

    text: `Hello ${username}! Welcome to the HireUs family. We are so thrilled to have you onboard! Please use the code, ${code}, to verify your email.`,

    html: ` <!DOCTYPE html>
              <html lang="en">
                <head>
                  <meta charset="UTF-8" />
                  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                  <style>
                    *,
                    * > * {
                      margin: 0;
                      padding: 0;
                      box-sizing: border-box;
                      color: #5a5858;
                    }

                    .container {
                      padding-inline: 1rem;
                    }

                    .container p {
                      margin-bottom: 1rem;
                      line-height: 1.5;
                    }

                    main {
                      width: 90%;
                      margin-inline: auto;
                      max-width: 620px;
                      font-family: Cambria, Cochin, Georgia, Times, "Times New Roman", serif;
                    }

                    header {
                      padding: 1.75rem;
                      text-align: center;
                      border-bottom: 1px solid #f7b946d7;
                    }

                    header img {
                      max-width: 150px;
                      display: inline;
                    }

                    .body {
                      padding: 2rem 1.1rem;
                    }

                    h1 {
                      font-size: 1rem;
                      margin-bottom: 1rem;
                      color: #000;
                    }

                    h3 {
                      margin-bottom: 1rem;
                      margin-top: 1rem;
                      color: #000;
                    }

                    .footer {
                      width: 80%;
                      margin: 1rem auto;
                      padding: 1rem;
                      text-align: center;
                    }

                    .footer small {
                      color: #b1b0b0;
                      font-size: 11px;
                      text-align: center;
                    }
                  </style>
                </head>
                <body>
                  <div class="container">
                    <main>
                      <header>
                        <img
                          src="https://res.cloudinary.com/doszbexiw/image/upload/v1711805286/HireUs_Logistics_Logo_hg21lo.png"
                          alt="logo"
                        />
                      </header>
                      <div class="body">
                        <h1>Hello ${username},</h1>
                        <p>
                          Welcome to the HireUs family! We are so thrilled to have you
                          onboard. <br />
                          And we have so many exciting features in stock for you. But first,
                          let us verify your email.
                        </p>
                        <p>Here's you verification code</p>
                        <h3>${code}</h3>
                      </div>

                      <div class="footer">
                        <small
                          >This message was intended for ${username}. If you did not sign up
                          on HireUs Logistics&trade;, <br />please ignore this email.</small
                        >
                      </div>
                    </main>
                  </div>
                </body>
              </html>`,
  };
};

export const resetPasswordMail = (payload: {
  username: string;
  otp: number;
}) => {
  return {
    text: `Dear ${payload.username}, you requested to reset your password on Afrolay. Use the 6-digit token below to initiate a password reset.`,

    html: ` <!doctype html>
            <html lang="en">
              <head>
                <meta charset="UTF-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                <style>
                  *,
                  * > * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                    color: #5a5858;
                  }

                  .container {
                    padding-inline: 1rem;
                  }

                  main {
                    width: 90%;
                    margin-inline: auto;
                    max-width: 620px;
                  }

                  header {
                    padding: 1.75rem;
                    text-align: center;
                    border-bottom: 1px solid #f7b946d7;
                  }

                  header img {
                    max-width: 150px;
                    display: inline;
                  }

                  .body {
                    padding: 2rem 1.1rem;
                  }

                  h1 {
                    font-size: 1rem;
                    margin-bottom: 1rem;
                    color: #000;
                  }

                  h3 {
                    margin-bottom: 1rem;
                    margin-top: 1rem;
                    color: #000;
                  }

                  .ps {
                    width: 80%;
                    margin: 1rem auto;
                    padding: 1rem;
                    text-align: center;
                  }

                  .ps small {
                    color: #b1b0b0;
                    font-size: 11px;
                    text-align: center;
                  }

                  @media screen and (min-width: 768px) {
                  .body, 
                  header, 
                  main,
                  .container {
                    background-color: #fff;
                    }
                  } 
                </style>
              </head>
              <body>
                <div class="container">
                  <main>
                    <header>
                      <img
                        src="https://res.cloudinary.com/doszbexiw/image/upload/v1703759856/Afrolay/logo-01_cjdnpu.png"
                        alt="logo"
                      />
                    </header>
                    <div class="body">
                      <h1>Dear ${payload.username},</h1>
                      <p>
                        You requested to reset your password on
                        <strong>Afrolay&trade;.</strong> Use the 6-digit code below to
                        initiate a password reset.
                      </p>
                      <h3>${payload.otp}</h3>
                      <p>This code is valid for the next 15 minutes.</p>
                    </div>

                    <div class="ps">
                      <small>This message was intended for ${payload.username}. If you did not request a
                        password reset from Afrolay&trade;, please ignore this email.</small>
                    </div>
                  </main>
                </div>
              </body>
            </html>`,
  };
};
export const resetPasswordSuccessMail = (payload: {
  username: string;
  timestamp: Date | string;
}) => {
  return {
    text: `Dear ${payload.username}, your password has been successfully updated. Timestamp: ${payload.timestamp}`,

    html: ` <!doctype html>
            <html lang="en">
              <head>
                <meta charset="UTF-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                <style> 
                  *,
                  * > * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                    color: #5a5858;
                  }

                  .container {
                    padding-inline: 1rem;
                  }

                  main {
                    width: 90%;
                    margin-inline: auto;
                    max-width: 620px;
                  }

                  header {
                    padding: 1.75rem;
                    text-align: center;
                    border-bottom: 1px solid #f7b946d7;
                  }

                  header img {
                    max-width: 150px;
                    display: inline;
                  }

                  .body {
                    padding: 2rem 1.1rem;
                  }

                  h1 {
                    font-size: 1rem;
                    margin-bottom: 1rem;
                    color: #000;
                  }

                  h3 {
                    margin-bottom: 1rem;
                    margin-top: 1rem;
                    color: #000;
                  }

                  .ps {
                    width: 80%;
                    margin: 1rem auto;
                    padding: 1rem;
                    text-align: center;
                  }

                  .ps small {
                    color: #b1b0b0;
                    font-size: 11px;
                    text-align: center;
                  }

                  .timestamp {
                    margin-top: 1rem;
                  }

                  @media screen and (min-width: 768px) {
                  .body, 
                  header, 
                  main,
                  .container {
                    background-color: #fff;
                    }
                  }
                </style>
              </head>
              <body>
                <div class="container">
                  <main>
                    <header>
                      <img
                        src="https://res.cloudinary.com/doszbexiw/image/upload/v1703759856/Afrolay/logo-01_cjdnpu.png"
                        alt="logo"
                      />
                    </header>
                    <div class="body">
                      <h1>Dear ${payload.username},</h1>
                      <p>
                        You have successfully updated your login password on
                        <strong>Afrolay&trade;.</strong>
                      </p>
                      <p>
                        To continue, you can securely <a href="https://afrolay.vercel.app/sign-in">login here.</a>
                      </p>
                      <p class="timestamp">
                        <strong>Timestamp: </strong> ${moment(
                          payload.timestamp
                        ).format("MMMM Do YYYY, h:mm:ss a")}
                      </p>
                    </div>

                    <div class="ps">
                      <small>This message was intended for ${
                        payload.username
                      }. If you did not initiate a
                        password reset on Afrolay&trade;, please ignore this email.</small>
                    </div>
                  </main>
                </div>
              </body>
            </html>`,
  };
};

import "express-async-errors";

import { config } from "dotenv";
import express from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import compression from "compression";
import formData from "express-form-data";
import SlackNotify from "slack-notify";

// Imports - custom modules
import { ErrorHandler } from "./setup/middlewares/error-handler";

config();
const app = express();

app.use(formData.parse());
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(express.json({ limit: "5mb" }));
app.use(helmet());
app.use(compression());
app.use(cookieParser());

// Load app routes and handlers
// app.use("/api/v1", router());

// slack jornalist
export const slackNotify = async ({
  message,
  channel,
}: {
  message: string;
  channel?: string;
}) => {
  const slack = SlackNotify(
    "https://hooks.slack.com/services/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"
  );
  try {
    await slack.send({
      channel: "#general",
      text: message,
      username: "sewkito-bot",
      icon_url: "https://earnathon.com/static/media/yellow-06.7e9ef266.svg",
    });
  } catch (error: any) {
    console.log(error);
  }
};
app.get("/", (req, res) => {
  res.status(200).json({ message: "Welcome" });
});
app.post("/api/v1/webhook", (req, res) => {
  if (Object.keys(req.body)) {
    console.log(req.body);

    slackNotify({ message: JSON.stringify(req.body) });
  }
  res.status(200).json({ message: req.body });
});

// Custom error handler
app.use(ErrorHandler);

/**
 * Start Server only after successful connection to database
 */
// const startServer = async () => {
//   try {
//     await connect(process.env.MONGO_URI!);
//     app.listen(process.env.PORT, () =>
//       console.log(`Server is listening on port: ${process.env.PORT}`)
//     );
//   } catch (error) {
//     console.log(
//       "An error occured while trying to connect to the database, please try again."
//     );
//   }
// };

// startServer();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server is listening on port: ${PORT}`));

import "express-async-errors";

import { config } from "dotenv";
import path from "path";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import compression from "compression";
import formData from "express-form-data";
import mongoSanitize from "express-mongo-sanitize";
import { connect } from "mongoose";

// Imports - custom modules
import { corsOptions, initializeCloudinary } from "./config";
import { errorHandler } from "./library/middlewares";

config({
  path:
    process.env.NODE_ENV === "development"
      ? path.join(__dirname, "..", ".env.development")
      : path.join(__dirname, "..", ".env"),
});

// import router from "./setup/router/router";

// initializeCloudinary();
const app = express();

if (process.env.NODE_ENV === "production") {
  app.use(cors(corsOptions));
} else {
  app.use(cors());
}

app.use(formData.parse());
app.use(express.urlencoded({ extended: true, limit: "50kb" }));
app.use(express.json({ limit: "1mb", type: "application/json" }));
app.use(helmet());
app.use(compression());
app.use(cookieParser());
app.use(mongoSanitize());

// Load app routes and handlers
// app.use("/api/v1", router());

// Custom error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

/**
 * Start Server only after successful connection to database
 */

// const startServer = async () => {
//   try {
//     await connect(process.env.MONGO_URI!);
//     app.listen(PORT, () => console.log(`Server is listening on port: ${PORT}`));
//   } catch (error) {
//     console.log("SERVER DOWN ===>> Something went wrong, please try again.");
//   }
// };

// startServer();

// Quick connection to server without connection to database
app.listen(PORT, () => console.log(`Server is listening on port: ${PORT}`));

import "express-async-errors";

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { connect } from "mongoose";
import compression from "compression";
import formData from "express-form-data";
import mongoSanitize from "express-mongo-sanitize";
import hpp from "hpp";

// Imports - custom modules
import { corsOptions } from "./config";
import cloudinaryConfig from "./config/cloudinary";
import { ErrorHandler } from "./library/middlewares/error-handler";

// import router from "./setup/router/router";

cloudinaryConfig();
const app = express();

app.use(cors(corsOptions));
app.use(formData.parse());
app.use(express.urlencoded({ extended: true, limit: "50kb" }));
app.use(express.json({ limit: "1mb" }));
app.use(helmet());
app.use(compression());
app.use(cookieParser());

// DATA SANITIZATION AGAINST NOSQL QUERY INJECTION
app.use(mongoSanitize());

// PREVENT PARAMETER POLLUTION
app.use(
  hpp({
    whitelist: [],
  })
);

// Load app routes and handlers
// app.use("/api/v1", router());

// Custom error handler
app.use(ErrorHandler);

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
app.listen(process.env.PORT, () =>
  console.log(`Server is listening on port: ${process.env.PORT}`)
);

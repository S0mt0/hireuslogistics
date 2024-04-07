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
import swaggerUi from "swagger-ui-express";
import YAML from "yamljs";

const swaggarDocs = YAML.load("./src/library/docs/01_auth.yaml");

// Imports - custom modules
import { corsOptions, envs, initializeCloudinary } from "./config";
import { errorHandler } from "./library";
import router from "./api/router";

config({
  path:
    process.env.NODE_ENV === "development"
      ? path.join(__dirname, "..", ".env.development")
      : path.join(__dirname, "..", ".env"),
});

initializeCloudinary();

const app = express();
const PORT = envs.port || 5000;

if (envs.env === "production") {
  app.use(cors(corsOptions));
} else {
  app.use(cors());
}

app.use(formData.parse());
app.use(express.urlencoded({ extended: true, limit: "100kb" }));
app.use(express.json({ limit: "10mb", type: "application/json" }));
app.use(helmet());
app.use(compression());
app.use(cookieParser());
app.use(mongoSanitize());

// Load app routes and handlers
app.use(
  "/api/v1/docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggarDocs, {
    customCss: ".swagger-ui .topbar { display: none }",
  })
);
app.use("/api/v1", router());

// Custom error handler
app.use(errorHandler);

/**
 * Start Server only after successful connection to database
 */

const startServer = async () => {
  try {
    await connect(process.env.DB_URL!);
    app.listen(PORT, () => console.log(`Server is listening on port: ${PORT}`));
  } catch (error) {
    console.log(
      "SERVER DOWN ===>> Something went wrong, please try again.\n\nError: ",
      error
    );
  }
};

startServer();

// Quick connection to server without database
// app.listen(PORT, () => console.log(`Server is listening on port: ${PORT}`));

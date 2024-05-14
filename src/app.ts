import "express-async-errors";
// import "dotenv/config";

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
import { config } from "dotenv";

// Imports - custom modules
import { corsOptions, envs, initializeCloudinary, swagger } from "./config";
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
// Serve static files from the 'public' folder
app.use(express.static(path.join(__dirname, "/public")));

// Load app routes and handlers
app.get("^/$|/index(.html)?", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "home.html"));
});

app.get("/api/v1/doc/auth-schema(.html)?", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "auth-schema.html"));
});

app.use(
  "/api/v1/doc(.html)?",
  swaggerUi.serve,
  swaggerUi.setup(swagger.config, {
    customCss: ".swagger-ui .topbar { display: none }",
  })
);

app.use("/api/v1", router());

// Handle synchronous errors
process.on("uncaughtException", (err) => {
  // Log error only in development environment
  envs.env === "development" &&
    console.log(
      "[API UNCAUGHTEXCEPTION ERROR]: ",
      err.message,
      "\n\nERROR STACK: ",
      err.stack,
      "\n\nTIMESTAMP: ",
      new Date().toLocaleTimeString()
    );

  setTimeout(() => {
    process.exit(1);
  }, 100);
});

/** Start Server only after successful connection to database */
const startServer = async () => {
  try {
    await connect(process.env.DB_URL!, { autoIndex: false });
    console.log("Connection to database established successfully...");

    app.listen(PORT, () => console.log(`Server is listening on port: ${PORT}`));
  } catch (error) {
    console.log("Something went wrong, please try again: ", error);
  }
};

// Asynchronous error handler
app.use(errorHandler);

// startServer();

// Quick connection to server without database
app.listen(PORT, () => console.log(`Server is listening on port: ${PORT}`));

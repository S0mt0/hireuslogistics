import "express-async-errors";
import "dotenv/config";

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
import colors from "colors";

colors.setTheme({
  silly: "rainbow",
  input: "grey",
  verbose: "cyan",
  prompt: "grey",
  info: "green",
  data: "grey",
  help: "cyan",
  warn: "yellow",
  debug: "blue",
  error: "red",
});

// Imports - custom modules
import { corsOptions, envs, initializeCloudinary, swagger } from "./config";
import { errorHandler, verifyFlwPayment } from "./library";
import router from "./api/router";

initializeCloudinary();

const app = express();
const PORT = envs.port || 5000;

app.use(cors(corsOptions));

// parse data with connect-multiparty.
app.use(formData.parse());
// delete from the request all empty files (size == 0)
app.use(formData.format());

// union the body and the files
// app.use(formData.union());
/* The above formData setup results to something the following:
req.files = {...} all files ==> creates a `files` property on the request object
req.body = {...} all data including files because of the `formData.union()` method
*/

app.use(express.urlencoded({ extended: true, limit: "50kb" }));
app.use(express.json({ limit: "15mb", type: "application/json" }));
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
});

// Asynchronous error handler
app.use(errorHandler);

/** Start Server only after successful connection to database */
const startServer = async () => {
  try {
    await connect(process.env.DB_URL!);
<<<<<<< HEAD
    console.log("Connection to database established successfully".rainbow);

    app.listen(PORT, () =>
      console.log(`Server is listening on port: ${PORT}`.blue)
    );
  } catch (error) {
    console.log("Something went wrong, please try again :::".rainbow, error);
=======
    console.log(
      "Connection to database established successfully".bgYellow.black
    );

    app.listen(PORT, () =>
      console.log(`Server is listening on port: ${PORT}`.green)
    );
  } catch (error) {
    console.log("Something went wrong, please try again :::".red, error);
>>>>>>> origin/main
  }
};

startServer();

// Quick connection to server without database
// app.listen(PORT, () =>
//   console.log(`Server is listening on port: ${PORT}`.blue)
// );

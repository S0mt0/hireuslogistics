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
require("express-async-errors");
require("dotenv/config");
const path_1 = __importDefault(require("path"));
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const helmet_1 = __importDefault(require("helmet"));
const compression_1 = __importDefault(require("compression"));
const express_form_data_1 = __importDefault(require("express-form-data"));
const express_mongo_sanitize_1 = __importDefault(require("express-mongo-sanitize"));
const mongoose_1 = require("mongoose");
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const colors_1 = __importDefault(require("colors"));
colors_1.default.setTheme({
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
const config_1 = require("./config");
const library_1 = require("./library");
const router_1 = __importDefault(require("./api/router"));
(0, config_1.initializeCloudinary)();
const app = (0, express_1.default)();
const PORT = config_1.envs.port || 5000;
app.use((0, cors_1.default)(config_1.corsOptions));
// parse data with connect-multiparty.
app.use(express_form_data_1.default.parse());
// delete from the request all empty files (size == 0)
app.use(express_form_data_1.default.format());
// union the body and the files
// app.use(formData.union());
/* The above formData setup results to something the following:
req.files = {...} all files ==> creates a `files` property on the request object
req.body = {...} all data including files because of the `formData.union()` method
*/
app.use(express_1.default.urlencoded({ extended: true, limit: "50kb" }));
app.use(express_1.default.json({ limit: "15mb", type: "application/json" }));
app.use((0, helmet_1.default)());
app.use((0, compression_1.default)());
app.use((0, cookie_parser_1.default)());
app.use((0, express_mongo_sanitize_1.default)());
// Serve static files from the 'public' folder
app.use(express_1.default.static(path_1.default.join(__dirname, "/public")));
// Load app routes and handlers
app.get("^/$|/index(.html)?", (req, res) => {
    res.sendFile(path_1.default.join(__dirname, "views", "home.html"));
});
app.get("/api/v1/doc/auth-schema(.html)?", (req, res) => {
    res.sendFile(path_1.default.join(__dirname, "views", "auth-schema.html"));
});
app.use("/api/v1/doc(.html)?", swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(config_1.swagger.config, {
    customCss: ".swagger-ui .topbar { display: none }",
}));
app.use("/api/v1", (0, router_1.default)());
// Handle synchronous errors
process.on("uncaughtException", (err) => {
    // Log error only in development environment
    config_1.envs.env === "development" &&
        console.log("[API UNCAUGHTEXCEPTION ERROR]: ", err.message, "\n\nERROR STACK: ", err.stack, "\n\nTIMESTAMP: ", new Date().toLocaleTimeString());
});
// Asynchronous error handler
app.use(library_1.errorHandler);
/** Start Server only after successful connection to database */
const startServer = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield (0, mongoose_1.connect)(process.env.DB_URL);
        console.log("Connection to database established successfully".rainbow);
        app.listen(PORT, () => console.log(`Server is listening on port: ${PORT}`.blue));
    }
    catch (error) {
        console.log("Something went wrong, please try again :::".rainbow, error);
    }
});
startServer();
// Quick connection to server without database
// app.listen(PORT, () =>
//   console.log(`Server is listening on port: ${PORT}`.blue)
// );
//# sourceMappingURL=app.js.map
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const fs_1 = __importDefault(require("fs"));
const swagger_jsdoc_1 = __importDefault(require("swagger-jsdoc"));
const package_json_1 = require("../../../package.json");
const __1 = require("../");
const description = fs_1.default
    .readFileSync("src/library/docs/description.md")
    .toString();
const swagger = {
    swaggerDefinition: {
        info: {
            version: package_json_1.version,
            description: description,
            title: `HireUs Logistics`,
            contact: { name: "Nkem Sewkito", email: "sewkito@gmail.com" },
            servers: [{ url: `http://localhost:${__1.envs.port}/api/v1` }],
            license: {
                name: " Apache 2.0",
                url: "http://www.apache.org/licenses/LICENSE-2.0.html",
            },
        },
    },
    apis: ["./src/library/docs/*/*.yml", "./src/library/docs/*.yml"],
};
exports.config = (0, swagger_jsdoc_1.default)(swagger);
//# sourceMappingURL=index.js.map
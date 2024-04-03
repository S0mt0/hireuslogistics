import fs from "fs";
import swaggerJsDoc, { Options } from "swagger-jsdoc";

import { version } from "../../../package.json";
import { envs } from "..";

const description = fs
  .readFileSync("src/library/docs/description.md")
  .toString();

const swagger: Options = {
  swaggerDefinition: {
    info: {
      version,
      description,
      title: `HireUs Logistics API Documentation`,
      contact: { name: "Somtochukwu Nkem", email: "sewkito@gmail.com" },
      servers: [{ url: `http://localhost:${envs.port}/api/v1` }],
      license: {
        url: "http://www.apache.org/licenses/LICENSE-2.0.html",
        name: "Apache License 2.0",
      },
    },
    tags: [
      {
        name: "Authentication",
        description:
          "From user registration, email veriification, login, forgot and reset password. Everything about authetication.",
      },
      {
        name: "User",
        description: "All user actions.",
      },
    ],
    schemes: ["HTTP", "HTTPS"],
  },
  apis: ["./src/library/docs/*.yml"],
};

const config = swaggerJsDoc(swagger);

export { config };

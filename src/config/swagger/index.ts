import fs from "fs";
import swaggerJsDoc, { Options } from "swagger-jsdoc";

import { version } from "../../../package.json";
import { envs } from "../";

const description = fs
  .readFileSync("src/library/docs/description.md")
  .toString();

const baseUrl =
  envs.env === "development"
    ? `http://localhost:${envs.port}/api/v1`
    : `https://hireus-logistics-be0a8c34296c.herokuapp.comapi/v1`;

const swagger: Options = {
  swaggerDefinition: {
    info: {
      version,
      description: description,
      title: `HireUs Logistics`,
      contact: { name: "Nkem Sewkito", email: "sewkito@gmail.com" },
      servers: [{ url: `http://localhost:${envs.port}/api/v1` }],
      license: {
        name: " Apache 2.0",
        url: "http://www.apache.org/licenses/LICENSE-2.0.html",
      },
    },
    schemes: ["http", "https"],
    // externalDocs: {
    //   url: "/api/v1/doc/auth-schema",
    //   description:
    //     " Learn more about specific required properties for the different account types",
    // },
  },
  apis: ["./src/library/docs/*/*.yml", "./src/library/docs/*.yml"],
};

export const config = swaggerJsDoc(swagger);

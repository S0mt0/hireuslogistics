import { config } from "dotenv";

if (process.env.NODE_ENV !== "production") {
  const configFile = `./.env.${process.env.NODE_ENV}`;
  config({ path: configFile });
} else {
  config();

  console.log(process.env.NODE_ENV);
  console.log(process.env.HEY);
}

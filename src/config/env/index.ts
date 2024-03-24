import { config } from "dotenv";
import Joi from "joi";
import path from "path";

// Configure app to use development env variables when in development mode and check if the required environment variables are available
config({
  path:
    process.env.NODE_ENV === "development"
      ? path.join(__dirname, "..", "..", "..", ".env.development")
      : path.join(__dirname, "..", "..", "..", ".env"),
});

// Validate the presence of most of the core env variables
const schema = Joi.object({
  NODE_ENV: Joi.string()
    .valid("development", "production", "test")
    .default("development"),
  PORT: Joi.number().required(),

  JWT_ACCESS_TOKEN_SECRET: Joi.string().required(),
  JWT_ACCESS_TOKEN_EXPIRATION: Joi.string().required(),

  JWT_REFRESH_TOKEN_SECRET: Joi.string().required(),
  JWT_REFRESH_TOKEN_EXPIRATION: Joi.string().required(),

  DB_URL: Joi.string().required().description("Database connection URL"),
  DB_SECURE: Joi.boolean().default(false),

  DEBUG: Joi.boolean().default(false),

  CLOUDINARY_CLOUD_NAME: Joi.string(),
  CLOUDINARY_API_KEY: Joi.string(),
  CLOUDINARY_API_SECRET: Joi.string(),
})
  .unknown()
  .required();

const { error, value } = schema.validate(process.env, {
  abortEarly: false,
  allowUnknown: true,
});

if (error) throw error;

// Export the validated env variables. At this point, they won't be undefined
export const env = value.NODE_ENV as "development" | "production" | "test";
export const port = value?.PORT as string;

export const dbURL = value.DB_URL as string;
export const dbSecure = value.DB_SECURE as boolean;

export const jwtAccessTokenSecret = value.JWT_ACCESS_TOKEN_SECRET as string;
export const jwtRefreshTokenSecret = value.JWT_REFRESH_TOKEN_SECRET as string;

export const jwtAccessTokenExpiration =
  value.JWT_ACCESS_TOKEN_EXPIRATION as string;
export const jwtRefreshTokenExpiration =
  value.JWT_REFRESH_TOKEN_EXPIRATION as string;

export const cloudinaryCloudName = value.CLOUDINARY_CLOUD_NAME as string;
export const cloudinaryApiKey = value.CLOUDINARY_API_KEY as string;
export const cloudinaryApiSecret = value.CLOUDINARY_API_SECRET as string;

export const debug = (env === "development" || value.DEBUG) as boolean;

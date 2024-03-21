import Joi from "joi";

const schema = Joi.object({
  NODE_ENV: Joi.string()
    .valid("development", "production", "test")
    .default("development"),
  PORT: Joi.number().required(),

  JWT_SECRET: Joi.string().required(),

  JWT_ACCESS_TOKEN_SECRET: Joi.string().required(),
  JWT_ACCESS_TOKEN_EXPIRATION: Joi.string().required(),

  JWT_REFRESH_TOKEN_SECRET: Joi.string().required(),
  JWT_REFRESH_TOKEN_SECRET_EXPIRATION: Joi.string().required(),

  DB_URL: Joi.string().required().description("Database connection URL"),
  DB_SECURE: Joi.boolean().default(false),

  DEBUG: Joi.boolean().default(false),
})
  .unknown()
  .required();

const { error, value } = schema.validate(process.env);

if (error) throw error;

export const env = value.NODE_ENV as string;
export const port = value.PORT as string;

export const dbURL = value.DB_URL as string;
export const dbSecure = value.DB_SECURE as string;

export const jwtAccessTokenSecret = value.JWT_ACCESS_TOKEN_SECRET as string;
export const jwtRefreshTokenSecret = value.JWT_REFRESH_TOKEN_SECRET as string;

export const jwtAccessTokenExpiration =
  value.JWT_ACCESS_TOKEN_EXPIRATION as string;
export const jwtRefreshTokenExpiration =
  value.JWT_REFRESH_TOKEN_EXPIRATION as string;

export const debug = (env === "development" || value.DEBUG) as boolean;

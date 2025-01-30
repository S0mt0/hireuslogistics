import { verifyJwtToken } from "../../library";

export const envs = {
  env: process.env.NODE_ENV as "development" | "production" | "test",
  port: process.env.PORT as string,

  googleAuthUser: process.env?.GOOGLE_AUTH_USER as string,
  googleAuthPassword: process.env?.GOOGLE_AUTH_PASSWORD as string,

  googleMapsApiKey: process.env?.GOOGLE_MAPS_API_KEY as string,

  googleClientId: process.env?.GOOGLE_CLIENT_ID as string,
  googleClientSecret: process.env?.GOOGLE_CLIENT_SECRET as string,

  dbURL: process.env.DB_URL as string,

  baseUrlProd: process.env.BASEURLPROD as string,
  baseUrlDev: `http://localhost:${process.env.PORT}` as string,
  baseUrl: (process.env.NODE_ENV === "development"
    ? `http://localhost:${process.env.PORT}`
    : process.env.BASEURLPROD) as string,

  jwtSecret: process.env.JWT_SECRET as string,
  jwtExpiration: process.env.JWT_EXPIRATION as string,

  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME as string,
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY as string,
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET as string,

  flwPubKey: process.env.FLW_PUBLIC_KEY as string,
  flwSecKey: process.env.FLW_SECRET_KEY as string,

  adminList: function () {
    const encoded = process.env.JWT_ENCODED_ALLOWED_ADMIN_LIST;
    return verifyJwtToken(encoded).data as string[];
  },
};

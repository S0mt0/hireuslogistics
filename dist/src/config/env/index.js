"use strict";
var _a, _b, _c, _d, _e;
Object.defineProperty(exports, "__esModule", { value: true });
exports.envs = void 0;
const library_1 = require("../../library");
exports.envs = {
    env: process.env.NODE_ENV,
    port: process.env.PORT,
    googleAuthUser: (_a = process.env) === null || _a === void 0 ? void 0 : _a.GOOGLE_AUTH_USER,
    googleAuthPassword: (_b = process.env) === null || _b === void 0 ? void 0 : _b.GOOGLE_AUTH_PASSWORD,
    googleMapsApiKey: (_c = process.env) === null || _c === void 0 ? void 0 : _c.GOOGLE_MAPS_API_KEY,
    googleClientId: (_d = process.env) === null || _d === void 0 ? void 0 : _d.GOOGLE_CLIENT_ID,
    googleClientSecret: (_e = process.env) === null || _e === void 0 ? void 0 : _e.GOOGLE_CLIENT_SECRET,
    dbURL: process.env.DB_URL,
    baseUrlProd: process.env.BASEURLPROD,
    baseUrlDev: `http://localhost:${process.env.PORT}`,
    baseUrl: (process.env.NODE_ENV === "development"
        ? `http://localhost:${process.env.PORT}`
        : process.env.BASEURLPROD),
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiration: process.env.JWT_EXPIRATION,
    cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME,
    cloudinaryApiKey: process.env.CLOUDINARY_API_KEY,
    cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET,
    flwPubKey: process.env.FLW_PUBLIC_KEY,
    flwSecKey: process.env.FLW_SECRET_KEY,
    adminList: function () {
        const encoded = process.env.JWT_ENCODED_ALLOWED_ADMIN_LIST;
        return (0, library_1.verifyJwtToken)(encoded).data;
    },
};
//# sourceMappingURL=index.js.map
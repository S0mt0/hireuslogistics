"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cloudinary = exports.initializeCloudinary = void 0;
const cloudinary_1 = require("cloudinary");
Object.defineProperty(exports, "cloudinary", { enumerable: true, get: function () { return cloudinary_1.v2; } });
const __1 = require("..");
/**
 * Configure cloudinary SDK with credentials
 * @returns Cloudinary configuration
 */
const initializeCloudinary = () => {
    cloudinary_1.v2.config({
        cloud_name: __1.envs.cloudinaryCloudName,
        api_key: __1.envs.cloudinaryApiKey,
        api_secret: __1.envs.cloudinaryApiSecret,
        secure: true,
    });
};
exports.initializeCloudinary = initializeCloudinary;
//# sourceMappingURL=index.js.map
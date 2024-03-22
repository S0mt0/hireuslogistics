import { CorsOptions } from "cors";

/**
 * Production origins
 */
const prodOrigin = ["https://placeholder.origin.prod"];

/**
 * Development origins
 */
const devOrigin = [
  "http://localhost:3000",
  "http://localhost:4173",
  "http://localhost:5173",
  "[::1]:3001",
  "[::1]:3000",
];

const allowedOrigins =
  process.env.NODE_ENV === "production" ? prodOrigin : devOrigin;

/**
 * Cors options
 */
export const corsOptions: CorsOptions = {
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "authorization",
    "Origin",
    "X-Requested-With",
    "Accept",
  ],

  credentials: true,
  optionsSuccessStatus: 200,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  origin: (origin, callback) => {
    if (allowedOrigins.indexOf(origin!) !== -1 || !origin) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
};

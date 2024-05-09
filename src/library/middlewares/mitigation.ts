import rateLimit from "express-rate-limit";

import { timeIn } from "../../config";

export const authAPILimit = rateLimit({
  windowMs: timeIn.minutes[15],
  limit: 10,
  message: "Too many login attempts, try again after one hour.",
});

export const PublicAPILimit = rateLimit({
  windowMs: timeIn.minutes[15],
  limit: 40,
});

export const createAccountAPILimit = rateLimit({
  windowMs: timeIn.minutes[15],
  limit: 10,
  message: "Too many accounts created from this IP, try again after one hour.",
  standardHeaders: true,
});

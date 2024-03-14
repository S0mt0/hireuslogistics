import rateLimit from "express-rate-limit";

export const authAPILimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 10,
  message: "Too many login attempts, try again after one hour.",
});

export const PublicAPiLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 40,
});

export const createAccountAPILimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 10,
  message: "Too many accounts created from this IP, try again after one hour.",
  standardHeaders: true,
});

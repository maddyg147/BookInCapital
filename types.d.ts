import { User } from "./shared/schema";

// Extend express-session with custom user ID
declare module "express-session" {
  interface SessionData {
    userId: number;
  }
}
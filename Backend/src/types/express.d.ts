import type { AuthPaylod } from "../middleware/auth.middleware.ts";
declare global {
    namespace Express {
        interface Request {
            user?:AuthPaylod;
        }
    }
}
export {};
import type { Request, Response, NextFunction } from "express";
import type { AuthPayload } from "./auth.middleware.js";

type UserRole = AuthPayload["role"];

export function allowRoles(...allowedRoles: UserRole[]) {
    return (req: Request, res: Response, next: NextFunction) => {

        // Check whether the user is logged in
        if (!req.user) {
            res.status(401).json({
                message: "Authentication required"
            });
            return;
        }

        // Check whether the user's role is allowed
        if (!allowedRoles.includes(req.user.role)) {
            res.status(403).json({
                message: "Access denied"
            });
            return;
        }

        // Allow the request to continue
        next();
    };
}
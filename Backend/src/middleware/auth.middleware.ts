import type { Request,Response,NextFunction} from "express";
import jwt from "jsonwebtoken";
import env from "../config/env.js";

// information store inside jwt token
export interface AuthPayload {
    userId: number;
    email: string;
    role: "student" | "teacher" | "admin";
}
export function authMiddleware(
    req:Request,
    res:Response,
    next:NextFunction
){
    try{
        // get the Authentication header
        const authHeader = req.headers.authorization;

        //check whether the token was provided
        if( !authHeader || !authHeader.startsWith("Bearer ")){
            res.status(401).json({
                message:"Authentication token is required"
            });
            return;
        }
        //extreract the token
        const token =authHeader.split(" ")[1];
        if (!token){
            res.status(401).json({
                message: "invalid authentication token"
            });
            return;
        }
    
// verify the token 
const decoded = jwt.verify(token, env.JWT_SECRET);
// Make sure decoded data is an object
if (typeof decoded === "string") {
    res.status(401).json({
        message: "Invalid authentication token"
    });
    return;
}

// Convert userId into a number
const userId = Number(decoded.userId);



// validet user information

if(
     !Number.isSafeInteger(userId) ||
    userId <= 0 ||
    typeof decoded.email !== "string" ||
    !["student", "teacher", "admin"].includes(decoded.role as string)
){
    res.status(401).json({
        message : "invalid authentication token"
    });
    return;
}
//attach authenticat user information to the request
req.user ={
    userId,
    email: decoded.email,
role: decoded.role as AuthPayload["role"]};
// allow the user request to continue
next();

}
 catch (error) {
    console.error("JWT verification error:", error);

    res.status(401).json({
        message: "Invalid or expired token"
    });
}
}
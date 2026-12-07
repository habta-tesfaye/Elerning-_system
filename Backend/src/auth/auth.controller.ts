import type { Request, Response } from "express";
import { validateRegisterData , validatLoginData } from "./auth.validation.js";
import { registerUser, loginUser }   from "./auth.service.js";
import { callbackify, getSystemErrorMessage } from "node:util";


// register controler
export async function registerController(
    req: Request,
    res: Response
) { 
try { 
    // 1. Receive registration data
     const data = req.body;
     
    const errorMessage = validateRegisterData(data);
    if (errorMessage) {
        res.status(400).json({
            message: errorMessage
        });
        return;
    }

    
    // Recived Registeration data
   
    const result = await registerUser(data);
    // send successful response
    res.status(201).json(result);

} catch (error){ 
    console.error("Registeration fail:" , error);
    if (error instanceof Error && error.message === "Email alerady regisiter "){
res.status(409).json({
    message: error. message
});
return;
    }
    res.status(500).json({
        message : "Regisistration faild"
    });
} 
}
// login controler
export async function loginController(req: Request, res: Response) {
    try {
        // 1. Get login data
        const data = req.body;

        // 2. Validate login data
        const errorMessage = validatLoginData(data);

        if (errorMessage) {
            res.status(400).json({
                message: errorMessage
            });
            return;
        }

        // 3. Call login service
        const result = await loginUser(data);

        // 4. Send successful response
        res.status(200).json(result);

    } catch (error) {
        if (
            error instanceof Error &&
            (
                error.message === "Invalid email or password" ||
                error.message === "Your account is not active"
            )
        ) {
            res.status(401).json({
                message: error.message
            });
            return;
        }

        console.error("Login error:", error);

        res.status(500).json({
            message: "Login failed"
        });
    }
}
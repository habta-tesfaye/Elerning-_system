
import type { RegisterData, LoginData } from "./auth.types.js";


// REGISTRATION VALIDATION
export function validateRegisterData(
    data: RegisterData
): string | null {

    // 1. Check full name
    if (
        !data.fullName ||
        data.fullName.trim().length < 3
    ) {
        return "Full name must contain at least 3 characters";
    }

    // 2. Check email
    if (
        typeof data.email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())
    ) {
        return "Please provide a valid email";
    }

    // 3. Check optional phone number
    if (
        data.phone &&
        !/^\d{10}$/.test(data.phone)
    ) {
        return "Phone number must be 10 digits";
    }

    return null;
}


// LOGIN VALIDATION
export function validateLoginData(
    data: LoginData
): string | null {

    // 1. Check email
    if (
        !data.email ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())
    ) {
        return "Please provide a valid email";
    }

    // 2. Check password presence
    if (
        typeof data.password !== "string" ||
        data.password.length === 0
    ) {
        return "Password is required";
    }

    return null;
}

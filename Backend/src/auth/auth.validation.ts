import type { RegisterData ,LoginData} from "./auth.types.js";
   

// registeration validet form
export function validateRegisterData( data: RegisterData): string | null {
   // check fullname 
   if (!data.fullName || data.fullName.trim().length< 3){
    return "Full name must contin at leaset 3 careacter";

   }
       // check ElementInternal
if (
    typeof data.email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())
) {
    return "Please provide a valid email";
}
    //check optional phone
    if(data.phone && !/^\d(10)$/.test(data.phone)){
        return " phone number muset be 10 digits"
    } return null;
}  


//login validation
export function validatLoginData( data: LoginData):string | null{
    if (!data.email || !data.email.includes("@")){
        return "please provide a valid email ";
    }
    if (!data.password || data.password.length<6){
        return "password must contain atleast 6 character";

    }
    return null;
}
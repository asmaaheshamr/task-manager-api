import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { config } from 'dotenv';
config();


// Middleware to protect routes
export const protect = async (req, res, next) => {
   try{
    const token = req.cookies.token;
    if(!token){
        return res.status(401).json({message: "No token provided"});
    }
    // Decode and verify the JWT token
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET)
    // if(!decodedToken){
    //     return res.status(401).json({error: "Forbidden - Invalid Token"});
    // }
   
       const user = await User.findById(decodedToken.userId);
       if(!user){
          return res.status(404).json({message: "User Not Found"});
       }
         req.user = user;
         next();
    }catch(error){
        console.log("Error In Protect Middleware", error.message);
        return res.status(401).json({message: "Invalid or expired token"});
    }
}



// Middleware for Admin-only access
export const adminOnly = (req,res,next) => {

     if(req.user && req.user.role === "admin"){
        next()
     }
     else{
        return res.status(403).json({message: "Access denied, admin only" })
     }
}





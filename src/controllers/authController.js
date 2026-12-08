import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import { createToken } from '../lib/token.js';

// @desc  Register a new User
// @route  Post / api/auth/register
// @access  public
 export const registerUser = async(req, res) => {
   try{
        const {name, email, password, profileImagUrl, adminInviteToken } = req.body;
        // New Data Validation
        if(!name || !email || !password){
            return res.status(400).json({message:"Please Enter Your Fields"});
        }
        // Check Length of Password
        if(password.length < 8){
            return res.status(400).json({message: "Password Must Be At Least 8 Character long"})
        }

        //Check if user already exists
        const userExist = await User.findOne({ email });
        if(userExist){
            return res.status(400).json({message: "User already exists"})
        }

        // Determine user role: Admin if correct token is provided otherwise member
        let role = "member";
        if(adminInviteToken && adminInviteToken === process.env.ADMIN_INVITE_TOKEN){
            role = "admin";
        }

        //Hash Password
         const salt = await bcrypt.genSalt(10);  
         const hashedPassword = await bcrypt.hash(password, salt); 
         //Create new user
         const user = await User.create({
            name,
            email,
            password: hashedPassword,
            profileImagUrl,
            role,
         });
         // Generate a JWT for the user and save it in a secure httpOnly cookie
         createToken(user._id,res);

         //Return User dats with jwt;
         res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            profileImagUrl: user.profileImagUrl,
         });
   }catch(error){
      console.log("Error In RegisterUser Mehod", error.message);
      return res.status(500).json({message: "Internal Server Error"})
   }
}

// @desc Login User
//@route Post / api/auth/login
//@access Public
export const loginUser = async(req, res) => {
      try{
            const {email, password} = req.body;

            const user = await User.findOne({ email })
            if(!user){
                return res.status(401).json({ message: "Invalid email or password" });
            }
           // compare password
           const isMatch = await bcrypt.compare(password, user.password);
           if(!isMatch){
               return res.status(401).json({ message: "Invalid email or password" });
           }
           // Create JWT and store it in cookie
            createToken(user._id,res);
            
           return res.status(200).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                profileImagUrl: user.profileImagUrl,  
            });
       }catch(error){
        console.log("Error In loginUser Method", error.message);
        return res.status(500).json({message: "Internal Server Error"});
      }
}

//@desc Get user profile
//@route Get/api/auth/profile
//@access Private (Requires Jwt)
export const getUserProfile = async(req, res) => {
   try{
       const user = await User.findById(req.user.id).select("-password");
       if(!user){
         return res.status(404).json({ message: "User not found"})
       }
       return res.status(200).json(user);

   }catch(error){
      console.log("Error In getUserProfile Method", error.message);
      return res.status(500).json({ message: "Internal Server Error"});
   }
}

//@desc Update user profile
//@route Put / api/auth/profile
//@access Private (Requires Jwt)
export const updateUserProfile = async (req, res) => {
    try{
        const user = await User.findById(req.user.id);

        if(!user){
            return res.status(404).json({ message: "User not found" });
        }
      
         user.name = req.body.name || user.name;
         user.email = req.body.email || user.email;

         if(req.body.password){
            const salt = await bcrypt.genSalt(10);    
            user.password= await  bcrypt.hash(req.body.password, salt);
         }

         const updateUser = await user.save();
        
         createToken(updateUser._id,res);

         return res.status(200).json({
            _id: updateUser._id,
            name: updateUser.name,
            email: updateUser.email,
            role: updateUser.role,
         });
    }catch(error){
        console.log("Error In updateUserProfile Method", error.message);
        return res.status(500).json({ message: "Internal Server Error"})
    }

}


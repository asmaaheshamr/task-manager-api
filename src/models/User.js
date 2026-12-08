import mongoose from "mongoose";


const userSchema = new mongoose.Schema({
    name:{
        type: String,
        required:true
    },
    email:{
        type: String,
        required: true,
        unique: true    // no repeat the same email
    },
    password:{
        type: String,
        required: true,
        minlength: 8
    },
    profileImagUrl:{
        type: String,
        default : null
    },
    role:{
        type: String,
        enum: ["admin", "member"] , default : "member" // role-based access
    }


}, { timestamps: true })


const User = mongoose.model("User", userSchema);

export default User;
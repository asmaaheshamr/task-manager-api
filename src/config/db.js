import mongoose from "mongoose";
import { config } from "dotenv";
config();

export const connectDb = async () => {
    try{
        const connection = await mongoose.connect(process.env.CONN_STRING)
        console.log(`Connected to DB: ${connection.connection.host}`)
    }catch(error){
        console.log("Error in connectDb:", error.message)
        process.exit(1);  // Stop the server if it can't connect to the database.
    }
}
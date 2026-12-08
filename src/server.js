import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { connectDb } from "./config/db.js";
dotenv.config();

import authRoutes from './routes/authRoutes.js'
import userRoutes from './routes/userRoutes.js'
import taskRoutes from './routes/taskRoutes.js'
import reportRoutes from './routes/reportRoutes.js'
import cookieParser from "cookie-parser";

const app = express();

// Middleware to handle cors
// app.use(
//     cors({
//         origin: process.env.CLIENT_URL || "*",
//         methods: ["GET", "POST", "PUT", "DELETE"],
//         allowedHeaders: ["Content-Type", "Authorization"]
//     })
// );
app.use(cors());

app.use(express.json());
app.use(cookieParser());
//  Serve uploaded images publicly so they can be opened via their URL
app.use("/uploads", express.static(path.join(process.cwd(), "uploads"))); 

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/reports", reportRoutes);


// start server
const port = process.env.PORT;
app.listen(port, () =>{
    console.log(`Server is running on port ${port}`);
    connectDb();
})


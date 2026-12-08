import Task from '../models/Task.js';
import User from '../models/User.js';
import bcrypt from 'bcryptjs'


// @desc  Get all users (Admin only)
// @route Get /api/users/
// @access Private (Admin)
export const getUsers = async (req, res) => {
    try {
        const users = await User.find({ role: 'member' }).select("-password");

        // Add task counts to each user
        const usersWithTaskCounts = await Promise.all(users.map(async (user) => {

            const pendingTasks = await Task.countDocuments({ assignedTo: user._id, status: "Pending" });
            const inProgressTasks = await Task.countDocuments({ assignedTo: user._id, status: "In Progress" });
            const completedTasks = await Task.countDocuments({ assignedTo: user._id, status: "Completed" });

            return {
                ...user._doc, // Include all existing user date
                pendingTasks,
                inProgressTasks,
                completedTasks,
            };
        }))
           return res.status(200).json(usersWithTaskCounts);
    } catch (error) {
        console.log("Error In getUsers Method", error.message);
        return res.status(500).json({ message: "Internal Server Error" })
    }
};

// @desc Get user by 
// @route Get /api/users/:id
// @access Private
export const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select("-password")
        if (!user) {
            return res.status(404).json({ message: "User Not Found" })
        }
        return res.status(200).json(user);
    } catch (error) {
        console.log("Error In getUserById Mehod", error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};


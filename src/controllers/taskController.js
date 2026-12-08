import Task from '../models/Task.js'

// @desc    Get all tasks (Admin: all, User: only assigned tasks)
// @route   Get  /api/tasks
// @access  Private
// ?????????????????????????????????????????????????????????????????????????????????????????????????????????????????????
export const getTasks = async (req, res) => {
    try {
        const { status } = req.query;
        let filter = {};    // filter { status : pending}

        if (status) {
            filter.status = status;
        }

        let tasks;

        if (req.user.role === "admin") {
            tasks = await Task.find(filter).populate(
                "assignedTo",
                "name email profileImagUrl"
            );
        } else {
            tasks = await Task.find({ ...filter, assignedTo: req.user._id }).populate(
                "assignedTo",
                "name email  profileImagUrl"
            );
        }

        //  Add comopleted todoChecklist count to each task
        tasks = await Promise.all(
            tasks.map(async (task) => {
                const completedCount = task.todoChecklist.filter(
                    (item) => item.completed
                ).length;
                return { ...task._doc, completedTodoCount: completedCount }
            })
        );

        //  Status summary counts
        const allTasks = await Task.countDocuments(
            req.user.role === "admin" ? {} : { assignedTo: req.user._id }
        );

        const pendingTasks = await Task.countDocuments({
            ...filter,
            status: "Pending",
            ...(req.user.role !== "admin" && { assignedTo: req.user._id }),
        });

        const inProgressTasks = await Task.countDocuments({
            ...filter,
            status: "In Progress",
            ...(req.user.role !== "admin" && { assignedTo: req.user._id }),
        });

        const completedTasks = await Task.countDocuments({
            ...filter,
            status: "Completed",
            ...(req.user.role !== "admin" && { assignedTo: req.user._id }),
        });

        res.json({
            tasks,
            statusSummary: {
                all: allTasks,
                pendingTasks,
                inProgressTasks,
                completedTasks,
            }
        });

    } catch (error) {
        console.log("Error In getTasks Method", error.message);
        return res.status(500).json({ message: "Internal Server Error" })
    }
};

// @desc    Get task by ID
// @route   Get /api/tasks/:id
// @access  Private
export const getTaskById = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id).populate(
            "assignedTo",
            "name email profilImagUrl"
        )
        if (!task) {
            return res.status(404).json({ message: "Task Not Found" })
        }

        return res.status(200).json(task);
    } catch (error) {
        console.log("Error In getTaskById Method", error.message);
        return res.status(500).json({ message: "Internal Server Error" })
    }
};

// @desc     Create a new task (Admin only)
// @route    Post /api/tasks/
// @access   Private  (Admin)
export const createTask = async (req, res) => {
    try {
        const { title, description, priority, dueDate, assignedTo, attachments, todoChecklist } = req.body;
        if (!Array.isArray(assignedTo)) {
            return res.status(400).json({ message: "assignedTo must be an array of user IDs" })
        };

        const task = await Task.create({
            title,
            description,
            priority,
            dueDate,
            assignedTo,
            attachments,
            todoChecklist,
            createdBy: req.user._id
        });
        return res.status(201).json({ message: "Task Created Successfully ", task });
    } catch (error) {
        console.log("Error In createTask Method", error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

// @desc   Update task details
// @route  Put /api/tasks/:id
// @access Private
export const updateTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: "Task Not found" });
        }

        const isAssigned = task.assignedTo.some(
            (userId) => userId.toString() === req.user._id.toString()
        );
        if (!isAssigned && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized" });
        }

        task.title = req.body.title || task.title;
        task.description = req.body.description || task.description;
        task.priority = req.body.priority || task.priority;
        task.dueDate = req.body.dueDate || task.dueDate;
        task.todoChecklist = req.body.todoChecklist || task.todoChecklist;
        task.attachments = req.body.attachments || task.attachments;

        if (req.body.assignedTo) {
            if (!Array.isArray(req.body.assignedTo)) {
                return res.status(400).json({ message: "assignedTo must be of array of user IDs" })
            }

            task.assignedTo = req.body.assignedTo;
        };

        const updatedTask = await task.save();
        return res.status(200).json({ message: "Task Update Successfully", updatedTask })
    } catch (error) {
        console.log("Error In updateTask Method", error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

//  @desc    Delete a task  (Admin only);
//  @route   Delete /api/tasks/:id
//  @access  Private (Admin)
export const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: "Task Not Found!" })
        }
        await task.deleteOne();
        return res.status(200).json({ message: "Task Deleted Successfully" })
    } catch (error) {
        console.log("Error In deleteTask Method", error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};

// @desc  Update task status
// @route Put / api/tasks/:id/status
// @access Private
export const updateTaskStatus = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ message: "Task Not Found" });
        }
        const isAssigned = task.assignedTo.some(
            (userId) => userId.toString() === req.user._id.toString()
        );
        if (!isAssigned && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized" })
        }

        task.status = req.body.status || task.status;

        if (task.status === "Completed") {
            task.todoChecklist.forEach((item) => (item.completed = true));
            task.progress = 100;
        }
        await task.save();
        return res.status(200).json({ message: "Task status Update", task })
    } catch (error) {
        console.log("Error In updateTaskStatus", error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};


// @desc   Update task  checklist
// @route  Put /api/tasks/:id/todo
// @acess  Private
export const updateTaskChecklist = async (req, res) => {
    try {
        const { todoChecklist } = req.body;
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: "Task Not Found" });
        }
        if (!task.assignedTo.includes(req.user._id) && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized to update checklist" })
        }
        task.todoChecklist = todoChecklist;  // Replace with update checklist

        // Auto-update progress  based on checklist completion
        const completedCount = task.todoChecklist.filter(
            (item) => item.completed
        ).length;
        const totalItems = task.todoChecklist.length;
        task.progress = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

        //  Auto-mark task as completed if all items are checked
        if (task.progress === 100) {
            task.status = "Completed";
        } else if (task.progress > 0) {
            task.status = "In Progress";
        } else {
            task.status = "Pending";
        }

        await task.save();
        const updatedTask = await Task.findById(req.params.id).populate(
            "assignedTo",
            "name email profileImageUrl"
        );

        return res.status(200).json({ message: "Task checklist updated", task: updatedTask })
    } catch (error) {
        console.log("Error In updateTaskChecklis Method", error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};


// @desc   Deshboard Date (Admin only);
// @route  Get / api/tasks/dashboard-data
// @access Private
export const getDashboardData = async (req, res) => {
    try {
        // Fetch statistics
        const totalTasks = await Task.countDocuments();
        const pendingTasks = await Task.countDocuments({ status: "Pending" });
        const completedTasks = await Task.countDocuments({ status: "Completed" });
        // Fetch overdue tasks that are not completed and past their due date
        const overdueTasks = await Task.countDocuments({
            status: { $ne: "Completed" },
            dueDate: { $lt: new Date() }, //$lt less than
        });

        // Ensure all possible statuses are included
        const taskStatues = ["Pending", "In Progress", "Completed"];
        const taskDistributionRaw = await Task.aggregate([
            {
                $group: {
                    _id: "$status",
                    count: { $sum: 1 },
                },
            },
        ]);
        const taskDistribution = taskStatues.reduce((acc, status) => { // بتاخد الداتا دي وتعملها بالشكل اللي إحنا عايزين اللي عملنها بي ال aggregate
            const formattedKey = status.replace(/\s+/g, ""); // Remove spaces for response key
            acc[formattedKey] =
                taskDistributionRaw.find((item) => item._id === status)?.count || 0;
            return acc;
        }, {});
        taskDistribution["All"] = totalTasks; // Add total count to taskDistribution

        // Ensure all priority levvels are included
        const taskPriorities = ["Low", "Medium", "High"];
        const taskPriorityLevelsRaw = await Task.aggregate([
            {
                $group: {
                    _id: "$priority",
                    count: { $sum: 1 },
                },
            },
        ]);
        const taskPriorityLevels = taskPriorities.reduce((acc, priority) => {
            acc[priority] =
                taskPriorityLevelsRaw.find((item) => item._id === priority)?.count || 0;
            return acc;
        }, {});

        // Fetch recent 10 tasks
        const recentTasks = await Task.find()
            .sort({ createdAt: -1 })
            .limit(10)
            .select("title status priority dueDate createdAt");

        return res.status(200).json({
            statistics: {
                totalTasks,
                pendingTasks,
                completedTasks,
                overdueTasks
            },
            charts: {
                taskDistribution,
                taskPriorityLevels,
            },
            recentTasks
        });
    } catch (error) {
        console.log("Error In getDashboardData  Method", error.message);
        return res.status(500).json({ message: "Internal Server Error" });
    }
};


// @desc    Deshboard Data (User-specific)
// @route   Get /api/tasks/user-dashboard-data
// @access  Private
export const getUserDashboardData = async (req, res) => {
    try {
        const userId = req.user._id // Only fetch data for the logged-in user

        // Fetch statistics for user-specific tasks
        const totalTasks = await Task.countDocuments({ assignedTo: userId });
        const pendingTasks = await Task.countDocuments({ assignedTo: userId, status: "Pending" });
        const completedTasks = await Task.countDocuments({ assignedTo: userId, status: "Completed" });
        const overdueTasks = await Task.countDocuments({
            assignedTo: userId,
            status: { $ne: "Completed" },
            dueDate: { $lt: new Date() },
        });

        // Task distribution by status
        const taskStatuses = ["Pending", "In Progress", "Completed"];
        const taskDistributionRaw = await Task.aggregate([
            { $match: { assignedTo: userId } },
            { $group: { _id: "$status", count: { $sum: 1 } } },
        ]);

        const taskDistribution = taskStatuses.reduce((acc, status) => {
            const formattedKey = status.replace(/\s+/g, "");
            acc[formattedKey] =
                taskDistributionRaw.find((item) => item._id === status)?.count || 0;
            return acc;
        }, {});
        taskDistribution["All"] = totalTasks;

        // Task distribibution by priority
        const taskPriorities = ["Low", "Medium", "High"];
        const taskPriorityLevelsRaw = await Task.aggregate([
            { $match: { assignedTo: userId } },
            { $group: { _id: "$priority", count: { $sum: 1 } } },
        ]);

        const taskPriorityLevels = taskPriorities.reduce((acc, priority) => {
            acc[priority] =
                taskPriorityLevelsRaw.find((item) => item._id === priority)?.count || 0;
            return acc;
        }, {});


        // Fetch recent 10 tasks for the logged-in user
        const recentTasks = await Task.find({ assignedTo: userId })
            .sort({ createdAt: -1 })
            .limit(10)
            .select("title status priority dueDate createdAt");

        return res.status(200).json({
            statistics: {
                totalTasks,
                pendingTasks,
                completedTasks,
                overdueTasks,
            },
            charts: {
                taskDistribution,
                taskPriorityLevels,
            },
            recentTasks,
        });
    } catch (error) {
        console.log("Error In getUserDashboardData  Method", error.message);
        return res.status(500).json({ message: "Internal Server Error" })
    }
};
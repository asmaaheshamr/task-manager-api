// This schema defines the structure of a Task document in the database.


import mongoose from "mongoose";

//  Schema for each checklist item inside a task.
const todoSchema = new mongoose.Schema({
    text:{
        type: String,
        required: true
    },
    completed:{  // هل الخطوة دي اتنفذت ولا لسه
        type: Boolean,
        default: false
    }
});

// Schema for Task. It defines the structure of each task stored in the database.
const taskSchema = new mongoose.Schema({
     title:{
        type: String,
        required: true
     },
     description: {
        type: String
     },
     priority:{   // بيحدد أولوية
        type: String,
        enum: ["Low", "Medium", "High"],
        default: "Medium"
     },
     status:{
        type: String,
        enum: ["Pending", "In Progress", "Completed"],  // Pending لسه مبدائش In Progress شغال عليها
        default: "Pending"
     },
     dueDate: {
        type: Date,
        required: true
     },
     assignedTo: [ //المستخدم أو المستخدمين المسؤولين عن تنفيذ الـ Task.  [] array
      { type: mongoose.Schema.Types.ObjectId, 
        ref: "User"
       }
      ],
      createdBy: { 
       type: mongoose.Schema.Types.ObjectId, 
        ref:"User"
      },
      attachments: [{ type: String }],  //اليوزر عايز يرفع ملفات مع المهمة
      todoChecklist: [todoSchema],
      progress: {  // ده بيحدد نسبة إنجاز الـ Task.
         type: Number, 
         default: 0
      }
}, { timestamps: true});


const Task = mongoose.model("Task", taskSchema);

export default  Task;
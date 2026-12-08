import express from 'express';
import { adminOnly, protect } from '../middlewares/authMiddleware.js';
import { exportTaskReport, exportUserReport } from '../controllers/reportController.js'

const router = express.Router();

router.get("/export/tasks", protect, adminOnly, exportTaskReport) // Export all tasks as excel/pdf
router.get("/export/users", protect, adminOnly, exportUserReport) // Export user task report

export default router;
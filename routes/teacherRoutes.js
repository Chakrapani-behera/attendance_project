import express from "express";
import { markTeacherAttendance } from "../controllers/teacherController.js";
const router = express.Router();
router.post("/mark-attendance", markTeacherAttendance);
export default router;
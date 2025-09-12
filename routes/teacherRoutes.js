import express from "express";
import { viewClassAttendance, getClasses, getSubjects } from "../controllers/teacherController.js";
const router = express.Router();
router.get("/classes", getClasses);
router.get("/subjects", getSubjects);
router.post("/view-attendance", viewClassAttendance);
export default router;

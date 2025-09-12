import express from "express";
import { markAttendance,viewAttendance } from "../controllers/studentController.js";
const router = express.Router();
router.post("/mark-attendance", markAttendance);
router.post("/view-attendance",viewAttendance);
export default router;
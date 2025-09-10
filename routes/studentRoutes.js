import express from "express";
import { markAttendance } from "../controllers/studentController.js";
const router = express.Router();
router.post("/mark-attendance", markAttendance);
export default router;
import express from "express";
import multer from "multer";
import { uploadStudentCSV, uploadTimetableCSV,uploadTeacherCSV } from "../controllers/adminController.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" }); // make sure uploads/ folder exists
// Routes
router.post("/upload-students", upload.single("file"), uploadStudentCSV);
router.post("/upload-teachers", upload.single("file"), uploadTeacherCSV);
router.post("/upload-timetable", upload.single("file"), uploadTimetableCSV);
export default router;

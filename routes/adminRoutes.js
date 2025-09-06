import express from "express";
import multer from "multer";
import { uploadStudentCSV, uploadTimetableCSV,uploadTeacherCSV } from "../controllers/adminController.js";

const router = express.Router();
const upload = multer({
  dest: "uploads/",
  fileFilter: (req, file, cb) => {
    // Accept only CSV files
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  }
});
// make sure uploads/ folder exists
// Routes
router.post("/upload-students", upload.single("file"), uploadStudentCSV);
router.post("/upload-teachers", upload.single("file"), uploadTeacherCSV);
router.post("/upload-timetable", upload.single("file"), uploadTimetableCSV);
export default router;

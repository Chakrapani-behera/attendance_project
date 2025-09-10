import express from "express";
import bodyParser from "body-parser";
import adminRoutes from "./routes/adminRoutes.js";
import { initializeAttendanceScheduler } from "./helpers/attendanceSchedular.js"
import studentRoutes from "./routes/studentRoutes.js";
// import teacherRoutes from "./routes/teacherRoutes.js";
const app = express();
app.use(bodyParser.json());
// Routes
app.use("/api/admin", adminRoutes);
app.use("/api/students", studentRoutes);
// app.use("/api/teachers", teacherRoutes);
app.use("/",(req,res)=>{
  res.send("welcome to our project")
})
const PORT = process.env.PORT || 5000;
initializeAttendanceScheduler();
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

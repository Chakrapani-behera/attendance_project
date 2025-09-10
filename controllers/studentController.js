import pool from "../config/db.js";
import { currentRunningSubject } from "../helpers/attendanceHelper.js";
import { face_authentication } from "../helpers/faceAuthHelper.js"; // Assuming this is where it's from

export const markAttendance = async (req, res) => {
  try {
    const { student_id } = req.body;
    if (!student_id) {
      return res.status(400).json({ status: "false", message: "Student ID is required." });
    }
    // Call attendance function
    const result = await someAttendanceFunction(student_id);

    return res.status(result.status === "true" ? 200 : 400).json(result);

  } catch (error) {
    console.error("Error marking attendance:", error);
    return res.status(500).json({
      status: "false",
      message: "An internal server error occurred."
    });
  }
};

const someAttendanceFunction = async (student_id) => {
  try {
    // Check if the student attended the class using face authentication
    const hasAttendedClass = await face_authentication(student_id);

    // Get the currently running subject for the student
    const currentSubject = await currentRunningSubject(student_id);

    if (!currentSubject || !currentSubject.subject) {
      return { status: "false", message: "No subject is running at this time" };
    }

    const { subject, class_id, teacher_id } = currentSubject;

    if (!hasAttendedClass) {
      return { status: "false", message: "Student has not attended the class." };
    }
    // Check if the teacher has marked attendance today
    const [teacherPresence] = await pool.query(
      "SELECT 1 FROM teacher_attendance WHERE teacher_id = ? AND attendance_date = CURRENT_DATE LIMIT 1",
      [teacher_id]
    );
    if (teacherPresence.length === 0) {
      // Teacher is absent → assign goals instead of incrementing attendance
      await assignGoalsIfTeacherAbsent(class_id, subject);
      return { status: "false", message: "Teacher is absent. Goals have been assigned to students." };
    }

    // Teacher is present → increment attendance
    await pool.query(
      `UPDATE student_attendance 
       SET total_no_of_attended = total_no_of_attended + 1 
       WHERE student_id = ? AND subject = ?`,
      [student_id, subject]
    );

    return { status: "true", message: "Attendance marked successfully." };

  } catch (error) {
    console.error("Error marking attendance:", error);
    return { status: "false", message: "An error occurred while marking attendance." };
  }
};


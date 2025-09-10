import pool from "../config/db.js";

// Find the current period based on the time and day
export const findCurrentPeriod = async () => {
  const now = new Date();
  const currentDay = now.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  if (currentDay === 0) {
    return { period_id: null, message: "No classes on Sunday" };
  }
  const currentTime = now.toTimeString().split(" ")[0]; // "HH:MM:SS"

  const [rows] = await pool.query(
    "SELECT period_id FROM periods WHERE start_time <= ? AND end_time > ?",
    [currentTime, currentTime]
  );

  if (rows.length > 0) {
    return { period_id: rows[0].period_id };
  }

  return { period_id: null, message: "It's outside period time" };
};

// Find the class of a student by student_id
export const studentClass = async (student_id) => {
  const [rows] = await pool.query(
    "SELECT class_id FROM student WHERE student_id = ?",
    [student_id]
  );

  if (rows.length > 0) {
    return { class_id: rows[0].class_id };
  }

  return { class_id: null, message: "Student's class not found" };
};

// Find the currently running subject for the student
export const currentRunningSubject = async (student_id) => {
  const classResult = await studentClass(student_id);
  if (!classResult.class_id) {
    return { subject: null, message: classResult.message };
  }
  const class_id = classResult.class_id;

  const periodResult = await findCurrentPeriod();
  if (!periodResult.period_id) {
    return { subject: null, message: periodResult.message };
  }
  const period_id = periodResult.period_id;

  const now = new Date();
  const day_id = now.getDay();

  const [rows] = await pool.query(
    "SELECT subject, teacher_id FROM timetable WHERE class_id = ? AND day_id = ? AND period_id = ?",
    [class_id, day_id, period_id]
  );

  if (rows.length > 0) {
    return { subject: rows[0].subject, class_id, teacher_id: rows[0].teacher_id };
  }
  return { subject: null, message: "No subject is running at this time" };
};
// export const subjectExistInStudentId = async (student_id, subject) => {
//   const [rows] = await pool.query(
//     "SELECT 1 FROM student_attendance WHERE student_id = ? AND subject = ? LIMIT 1",
//     [student_id, subject]
//   );
//   if (rows.length > 0) {
//     return true;
//   }
//   return false;
// };
export const initializeStudentAttendance = async () => {
  const [students] = await pool.query("SELECT student_id, class_id FROM student");
  for (const student of students) {
    const { student_id, class_id } = student;
    // Get distinct subjects for this student's class
    const [subjects] = await pool.query(
      "SELECT DISTINCT subject FROM timetable WHERE class_id = ?",
      [class_id]
    );
    for (const subjectRow of subjects) {
      const subject = subjectRow.subject;

      // Check if this attendance record already exists
      const [existing] = await pool.query(
        "SELECT 1 FROM student_attendance WHERE student_id = ? AND subject = ?",
        [student_id, subject]
      );
      if (existing.length === 0) {
        await pool.query(
          "INSERT INTO student_attendance (student_id, subject, total_no_of_classes, total_no_of_attended) VALUES (?, ?, 0, 0)",
          [student_id, subject]
        );
      }
    }
  }
};


export const incrementTotalClassesForOngoing = async () => {
  try {
    const now = new Date();
    const currentTime = now.toTimeString().split(" ")[0]; // "HH:MM:SS"
    const currentDay = now.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday

    if (currentDay === 0) {
      console.log("No classes on Sunday");
      return;
    }

    const [timetables] = await pool.query(
      `SELECT t.class_id, t.subject, t.teacher_id
       FROM timetable t
       JOIN periods p ON t.period_id = p.period_id
       WHERE t.day_id = ? AND p.start_time <= ? AND p.end_time > ?`,
      [currentDay, currentTime, currentTime]
    );

    if (timetables.length === 0) {
      console.log("No ongoing timetable entries found at this time.");
      return;
    }

    for (const timetable of timetables) {
      const { class_id, subject, teacher_id } = timetable;

      const [students] = await pool.query(
        "SELECT student_id FROM student WHERE class_id = ?",
        [class_id]
      );

      if (students.length === 0) {
        console.log(`No students found for class_id ${class_id}. Skipping.`);
        continue;
      }

      // Check if the teacher is present today
      const [teacherPresence] = await pool.query(
        "SELECT 1 FROM teacher_attendance WHERE teacher_id = ? AND attendance_date = CURRENT_DATE LIMIT 1",
        [teacher_id]
      );

      if (teacherPresence.length === 0) {
        console.log(`Teacher is absent for class_id ${class_id}, subject ${subject}. Assigning goals to students.`);
        await assignGoalsIfTeacherAbsent(class_id, subject);
        continue; // Skip attendance increment
      }

      console.log(`Teacher is present for class_id ${class_id}, subject ${subject}. Updating attendance.`);

      // Teacher is present → increment total classes
      for (const student of students) {
        const student_id = student.student_id;
        await pool.query(
          `INSERT INTO student_attendance (student_id, subject, total_no_of_classes, total_no_of_attended)
           VALUES (?, ?, 1, 0)
           ON DUPLICATE KEY UPDATE total_no_of_classes = total_no_of_classes + 1`,
          [student_id, subject]
        );
      }
    }

    console.log("Attendance process completed.");
  } catch (error) {
    console.error("Error incrementing total classes:", error);
  }
};





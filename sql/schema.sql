create database attendance;
use attendance;
-- USERS TABLE (for login: admin, teacher, student)
create table users (
    email varchar(100) primary key,
    password char(60) not null, -- bcrypt hash
    role enum('student','teacher','admin') not null
);
create table class_room (
    class_id int auto_increment primary key,
    class_name varchar(50) unique not null,
    latitude decimal(11,8) not null,
    longitude decimal(10,8) not null
);
-- STUDENTS TABLE
create table student (
    student_id varchar(50) primary key,
    roll_no int not null,
    student_name varchar(100) not null,
    class_id int,
    email varchar(50) unique,
	phone_number VARCHAR(15),   
    face_image_path varchar(255),
    foreign key (class_id) references class_room(class_id)
);

-- TEACHERS TABLE
create table teacher (
    teacher_id int primary key,
    teacher_name varchar(100) not null,
    email varchar(100) unique
);

CREATE TABLE days (
    day_id INT AUTO_INCREMENT PRIMARY KEY,
    day_name VARCHAR(20) UNIQUE NOT NULL
);
INSERT INTO days (day_name)
VALUES 
('monday'), ('tuesday'), ('wednesday'),
('thursday'), ('friday'), ('saturday');
CREATE TABLE periods (
    period_id INT AUTO_INCREMENT PRIMARY KEY,
    period_number INT NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL
);
INSERT INTO periods (period_number, start_time, end_time)
VALUES 
(1, '09:15:00', '10:15:00'),
(2, '10:15:00', '11:15:00'),
(3, '11:15:00', '12:15:00'),
(4, '12:15:00', '13:15:00'),
(5, '14:15:00', '15:15:00'),
(6, '15:15:00', '16:15:00');

-- TIMETABLE (each period with timings)
CREATE TABLE timetable (
    timetable_id INT AUTO_INCREMENT PRIMARY KEY,
    class_id INT NOT NULL,
    day_id INT NOT NULL,
    period_id INT NOT NULL,
    subject VARCHAR(100) NOT NULL,
    teacher_id INT,
    FOREIGN KEY (class_id) REFERENCES class_room(class_id),
    FOREIGN KEY (day_id) REFERENCES days(day_id),
    FOREIGN KEY (period_id) REFERENCES periods(period_id),
    FOREIGN KEY (teacher_id) REFERENCES teacher(teacher_id)
);
-- ATTENDANCE TABLE (per student, per subject, per day/period)
CREATE TABLE student_attendance (
    attendance_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(50) NOT NULL,
    subject VARCHAR(100) NOT NULL,
    attendance_date DATE,
    attendance_time TIME,
    total_no_of_classes INT DEFAULT 0,
    total_no_of_attended INT DEFAULT 0,
    UNIQUE KEY unique_student_subject_time (student_id, subject, attendance_date, attendance_time),
    FOREIGN KEY (student_id) REFERENCES student(student_id)
);
CREATE TABLE teacher_attendance (
    attendance_id INT AUTO_INCREMENT PRIMARY KEY,
    teacher_id INT NOT NULL,
    attendance_date DATE NOT NULL,
    UNIQUE KEY unique_teacher_date (teacher_id, attendance_date),
    FOREIGN KEY (teacher_id) REFERENCES teacher(teacher_id)
);
-- GOALS TABLE (personal student goals)
create table student_goals (
    goal_id int auto_increment primary key,
    student_id varchar(50) not null,
    goals varchar(300) not null,
    created_at timestamp default current_timestamp,
    foreign key (student_id) references student(student_id)
);
INSERT INTO class_room (class_name, latitude, longitude)
VALUES ('CSE-A', 20.296059, 85.824539);
drop database attendance;
select * from class_room;
select * from student;
select * from student_attendance;
select * from teacher;
select * from timetable;
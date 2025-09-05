create database attendance;
use attendance;
-- USERS TABLE (for login: admin, teacher, student)
create table users (
    email varchar(100) primary key,
    password char(60) not null, -- bcrypt hash
    role enum('student','teacher','admin') not null
);

-- STUDENTS TABLE
create table student (
    student_id varchar(50) primary key,
    roll_no int not null,
    student_name varchar(100) not null,
    class_id int,
	phone_number VARCHAR(15),     
    face_image_path varchar(255),
    face_encoding longtext,
    foreign key (class_id) references class_room(class_id)
);

-- TEACHERS TABLE
create table teacher (
    teacher_id int auto_increment primary key,
    teacher_name varchar(100) not null,
    email varchar(100) unique
);

-- CLASSROOM TABLE
create table class_room (
    class_id int auto_increment primary key,
    class_name varchar(50) unique not null,
    latitude decimal(11,8) not null,
    longitude decimal(10,8) not null
);

-- TIMETABLE (each period with timings)
create table timetable (
    timetable_id int auto_increment primary key,
    class_id int not null,
    day_of_week enum('monday','tuesday','wednesday','thursday','friday','saturday') not null,
    subject varchar(100) not null,
    start_time time not null,
    end_time time not null,
    teacher_id int,
    foreign key (class_id) references class_room(class_id),
    foreign key (teacher_id) references teacher(teacher_id)
);

-- ATTENDANCE TABLE (per student, per subject, per day/period)
create table student_attendance (
    attendance_id int auto_increment primary key,
    student_id varchar(50) not null,
    timetable_id int not null,
    status enum('present','absent') not null,
    attendance_date date default (current_date),
    marked_at timestamp default current_timestamp,
    foreign key (student_id) references student(student_id),
    foreign key (timetable_id) references timetable(timetable_id)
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
insert into teacher(teacher_name,email)
values('srilakshmi','srilakshmi@example.com');
drop database attendance;
select * from class_room;
select * from student;
select * from teacher;
select * from timetable;

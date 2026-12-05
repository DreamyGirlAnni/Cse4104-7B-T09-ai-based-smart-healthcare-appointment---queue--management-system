INSERT INTO hospitals (name, address, phone) VALUES
('City General Hospital', 'Khulna', '01700000001'),
('Green Life Clinic', 'Khulna', '01700000002');

INSERT INTO departments (hospital_id, department_name)
SELECT h.hospital_id, d.name
FROM hospitals h
CROSS JOIN (VALUES ('Cardiology'), ('Dermatology'), ('General Medicine')) AS d(name);

INSERT INTO services (hospital_id, service_name, description)
SELECT hospital_id, 'General Consultation', 'Regular doctor visit'
FROM hospitals;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO users (name, email, password_hash, role) VALUES
('Dr. Test Cardio', 'doctor@test.com', crypt('test1234', gen_salt('bf', 10)), 'doctor'),
('Test Admin', 'admin@test.com', crypt('test1234', gen_salt('bf', 10)), 'admin');

INSERT INTO doctors (user_id, hospital_id, department_id, specialization)
SELECT u.user_id, d.hospital_id, d.department_id, 'Cardiology'
FROM users u, departments d
WHERE u.email = 'doctor@test.com' AND d.department_name = 'Cardiology'
ORDER BY d.department_id
LIMIT 1;

INSERT INTO doctor_schedules (doctor_id, schedule_date, start_time, end_time)
SELECT doctor_id, '2026-12-10', '10:00', '12:00' FROM doctors;
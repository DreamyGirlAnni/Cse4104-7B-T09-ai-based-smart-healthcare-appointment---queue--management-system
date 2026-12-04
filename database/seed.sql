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
CREATE TABLE users (
  user_id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(20),
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(10) NOT NULL DEFAULT 'patient' CHECK (role IN ('patient','doctor','admin')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE hospitals (
  hospital_id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  address TEXT,
  phone VARCHAR(20)
);

CREATE TABLE departments (
  department_id SERIAL PRIMARY KEY,
  hospital_id INT NOT NULL REFERENCES hospitals(hospital_id),
  department_name VARCHAR(100) NOT NULL,
  UNIQUE (hospital_id, department_name)
);

CREATE TABLE doctors (
  doctor_id SERIAL PRIMARY KEY,
  user_id INT NOT NULL UNIQUE REFERENCES users(user_id),
  hospital_id INT NOT NULL REFERENCES hospitals(hospital_id),
  department_id INT NOT NULL REFERENCES departments(department_id),
  specialization VARCHAR(100) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE services (
  service_id SERIAL PRIMARY KEY,
  hospital_id INT NOT NULL REFERENCES hospitals(hospital_id),
  service_name VARCHAR(100) NOT NULL,
  description TEXT
);

CREATE TABLE doctor_schedules (
  schedule_id SERIAL PRIMARY KEY,
  doctor_id INT NOT NULL REFERENCES doctors(doctor_id),
  schedule_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  slot_minutes INT NOT NULL DEFAULT 30 CHECK (slot_minutes > 0),
  CHECK (end_time > start_time),
  UNIQUE (doctor_id, schedule_date, start_time)
);

CREATE TABLE appointments (
  appointment_id SERIAL PRIMARY KEY,
  patient_id INT NOT NULL REFERENCES users(user_id),
  doctor_id INT NOT NULL REFERENCES doctors(doctor_id),
  service_id INT REFERENCES services(service_id),
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  status VARCHAR(15) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed','completed','cancelled','skipped')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX no_double_booking
  ON appointments (doctor_id, appointment_date, appointment_time)
  WHERE status <> 'cancelled';

CREATE TABLE queue_sessions (
  queue_id SERIAL PRIMARY KEY,
  doctor_id INT NOT NULL REFERENCES doctors(doctor_id),
  queue_date DATE NOT NULL,
  current_token INT NOT NULL DEFAULT 0,
  UNIQUE (doctor_id, queue_date)
);

CREATE TABLE queue_tickets (
  ticket_id SERIAL PRIMARY KEY,
  queue_id INT NOT NULL REFERENCES queue_sessions(queue_id),
  appointment_id INT NOT NULL UNIQUE REFERENCES appointments(appointment_id),
  token_number INT NOT NULL,
  status VARCHAR(15) NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting','in_progress','completed','skipped','cancelled')),
  estimated_wait_minutes INT,
  UNIQUE (queue_id, token_number)
);

CREATE TABLE notifications (
  notification_id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(user_id),
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE ai_predictions (
  prediction_id SERIAL PRIMARY KEY,
  ticket_id INT NOT NULL REFERENCES queue_tickets(ticket_id),
  predicted_wait_minutes INT NOT NULL,
  prediction_time TIMESTAMP NOT NULL DEFAULT NOW()
);CREATE TABLE users (
  user_id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(20),
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(10) NOT NULL DEFAULT 'patient' CHECK (role IN ('patient','doctor','admin')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE hospitals (
  hospital_id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  address TEXT,
  phone VARCHAR(20)
);

CREATE TABLE departments (
  department_id SERIAL PRIMARY KEY,
  hospital_id INT NOT NULL REFERENCES hospitals(hospital_id),
  department_name VARCHAR(100) NOT NULL,
  UNIQUE (hospital_id, department_name)
);

CREATE TABLE doctors (
  doctor_id SERIAL PRIMARY KEY,
  user_id INT NOT NULL UNIQUE REFERENCES users(user_id),
  hospital_id INT NOT NULL REFERENCES hospitals(hospital_id),
  department_id INT NOT NULL REFERENCES departments(department_id),
  specialization VARCHAR(100) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE services (
  service_id SERIAL PRIMARY KEY,
  hospital_id INT NOT NULL REFERENCES hospitals(hospital_id),
  service_name VARCHAR(100) NOT NULL,
  description TEXT
);

CREATE TABLE doctor_schedules (
  schedule_id SERIAL PRIMARY KEY,
  doctor_id INT NOT NULL REFERENCES doctors(doctor_id),
  schedule_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  slot_minutes INT NOT NULL DEFAULT 30 CHECK (slot_minutes > 0),
  CHECK (end_time > start_time),
  UNIQUE (doctor_id, schedule_date, start_time)
);

CREATE TABLE appointments (
  appointment_id SERIAL PRIMARY KEY,
  patient_id INT NOT NULL REFERENCES users(user_id),
  doctor_id INT NOT NULL REFERENCES doctors(doctor_id),
  service_id INT REFERENCES services(service_id),
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  status VARCHAR(15) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed','completed','cancelled','skipped')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX no_double_booking
  ON appointments (doctor_id, appointment_date, appointment_time)
  WHERE status <> 'cancelled';

CREATE TABLE queue_sessions (
  queue_id SERIAL PRIMARY KEY,
  doctor_id INT NOT NULL REFERENCES doctors(doctor_id),
  queue_date DATE NOT NULL,
  current_token INT NOT NULL DEFAULT 0,
  UNIQUE (doctor_id, queue_date)
);

CREATE TABLE queue_tickets (
  ticket_id SERIAL PRIMARY KEY,
  queue_id INT NOT NULL REFERENCES queue_sessions(queue_id),
  appointment_id INT NOT NULL UNIQUE REFERENCES appointments(appointment_id),
  token_number INT NOT NULL,
  status VARCHAR(15) NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting','in_progress','completed','skipped','cancelled')),
  estimated_wait_minutes INT,
  UNIQUE (queue_id, token_number)
);

CREATE TABLE notifications (
  notification_id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(user_id),
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE ai_predictions (
  prediction_id SERIAL PRIMARY KEY,
  ticket_id INT NOT NULL REFERENCES queue_tickets(ticket_id),
  predicted_wait_minutes INT NOT NULL,
  prediction_time TIMESTAMP NOT NULL DEFAULT NOW()
);
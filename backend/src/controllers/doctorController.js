const pool = require('../config/db');

const DOCTOR_SQL = `
  SELECT d.doctor_id, u.name, d.specialization, h.name AS hospital, dp.department_name
  FROM doctors d
  JOIN users u ON u.user_id = d.user_id
  JOIN hospitals h ON h.hospital_id = d.hospital_id
  JOIN departments dp ON dp.department_id = d.department_id
  WHERE d.is_active = TRUE AND u.is_active = TRUE`;

exports.listDoctors = async (req, res, next) => {
  try {
    const search = `%${req.query.search || ''}%`;
    const result = await pool.query(
      `${DOCTOR_SQL} AND (u.name ILIKE $1 OR d.specialization ILIKE $1) ORDER BY u.name`,
      [search]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};

exports.getDoctor = async (req, res, next) => {
  try {
    const result = await pool.query(`${DOCTOR_SQL} AND d.doctor_id = $1`, [req.params.doctorId]);
    if (!result.rows[0]) return res.status(404).json({ message: 'Doctor not found' });
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.getSchedules = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT s.schedule_id, to_char(s.schedule_date, 'YYYY-MM-DD') AS date,
              to_char(slot, 'HH24:MI') AS time
       FROM doctor_schedules s
       JOIN doctors d ON d.doctor_id = s.doctor_id AND d.is_active = TRUE
       CROSS JOIN LATERAL generate_series(
         s.schedule_date + s.start_time,
         s.schedule_date + s.end_time - make_interval(mins => s.slot_minutes),
         make_interval(mins => s.slot_minutes)
       ) AS slot
       WHERE s.doctor_id = $1 AND s.schedule_date >= CURRENT_DATE
         AND NOT EXISTS (
           SELECT 1 FROM appointments a
           WHERE a.doctor_id = s.doctor_id AND a.appointment_date = s.schedule_date
             AND a.appointment_time = slot::time AND a.status <> 'cancelled'
         )
       ORDER BY slot`,
      [req.params.doctorId]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};
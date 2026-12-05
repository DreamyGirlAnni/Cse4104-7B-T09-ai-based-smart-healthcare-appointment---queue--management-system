const pool = require('../config/db');

exports.book = async (req, res, next) => {
  const { doctor_id, date, time } = req.body;
  let client;
  try {
    client = await pool.connect();
    await client.query('BEGIN');

    const slot = await client.query(
      `SELECT 1 FROM doctor_schedules s
       JOIN doctors d ON d.doctor_id = s.doctor_id AND d.is_active = TRUE
       WHERE s.doctor_id = $1 AND s.schedule_date = $2::date AND $2::date >= CURRENT_DATE
         AND $3::time >= s.start_time
         AND $3::time + make_interval(mins => s.slot_minutes) <= s.end_time
         AND MOD(EXTRACT(EPOCH FROM ($3::time - s.start_time))::int, s.slot_minutes * 60) = 0`,
      [doctor_id, date, time]
    );
    if (!slot.rows[0]) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'This slot is not available' });
    }

    const appt = await client.query(
      `INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time)
       VALUES ($1, $2, $3, $4) RETURNING appointment_id, status`,
      [req.user.user_id, doctor_id, date, time]
    );

    const queue = await client.query(
      `INSERT INTO queue_sessions (doctor_id, queue_date) VALUES ($1, $2)
       ON CONFLICT (doctor_id, queue_date) DO UPDATE SET doctor_id = EXCLUDED.doctor_id
       RETURNING queue_id`,
      [doctor_id, date]
    );

    const ticket = await client.query(
      `INSERT INTO queue_tickets (queue_id, appointment_id, token_number)
       SELECT $1::int, $2::int, COALESCE(MAX(token_number), 0) + 1
       FROM queue_tickets WHERE queue_id = $1::int
       RETURNING token_number`,
      [queue.rows[0].queue_id, appt.rows[0].appointment_id]
    );

    await client.query('COMMIT');
    res.status(201).json({ message: 'Appointment booked', ...appt.rows[0], ...ticket.rows[0] });
  } catch (err) {
    if (client) await client.query('ROLLBACK').catch(() => {});
    if (err.code === '23505') return res.status(409).json({ message: 'Slot already booked' });
    next(err);
  } finally {
    if (client) client.release();
  }
};

exports.myAppointments = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT appointment_id, doctor_id, to_char(appointment_date, 'YYYY-MM-DD') AS date,
              appointment_time AS time, status
       FROM appointments WHERE patient_id = $1
       ORDER BY appointment_date, appointment_time`,
      [req.user.user_id]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};

exports.cancel = async (req, res, next) => {
  try {
    const result = await pool.query(
      `WITH a AS (
         UPDATE appointments SET status = 'cancelled'
         WHERE appointment_id = $1 AND patient_id = $2 AND status = 'confirmed'
         RETURNING appointment_id
       )
       UPDATE queue_tickets SET status = 'cancelled'
       WHERE appointment_id IN (SELECT appointment_id FROM a)
       RETURNING appointment_id`,
      [req.params.id, req.user.user_id]
    );
    if (!result.rows[0]) return res.status(404).json({ message: 'No cancellable appointment found' });
    res.json({ message: 'Appointment cancelled' });
  } catch (err) {
    next(err);
  }
};

exports.queueStatus = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT t.token_number, t.status, q.current_token
       FROM appointments a
       JOIN queue_tickets t ON t.appointment_id = a.appointment_id
       JOIN queue_sessions q ON q.queue_id = t.queue_id
       WHERE a.appointment_id = $1 AND a.patient_id = $2`,
      [req.params.id, req.user.user_id]
    );
    if (!result.rows[0]) return res.status(404).json({ message: 'Queue information not found' });
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};
const router = require('express').Router();
const { body, param } = require('express-validator');
const pool = require('../config/db');
const { protect, allowRoles } = require('../middleware/auth');
const { validate } = require('../validators/authValidator');

router.get('/doctor/appointments', protect, allowRoles('doctor'), async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT a.appointment_id, u.name AS patient, to_char(a.appointment_date, 'YYYY-MM-DD') AS date,
              a.appointment_time AS time, a.status, t.token_number
       FROM appointments a
       JOIN doctors d ON d.doctor_id = a.doctor_id
       JOIN users u ON u.user_id = a.patient_id
       LEFT JOIN queue_tickets t ON t.appointment_id = a.appointment_id
       WHERE d.user_id = $1
       ORDER BY a.appointment_date, a.appointment_time`,
      [req.user.user_id]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

router.patch('/doctor/appointments/:id/status', protect, allowRoles('doctor'),
  param('id').isInt({ min: 1, max: 2147483647 }).withMessage('Invalid appointment ID'),
  body('status').isIn(['completed', 'skipped']).withMessage('Status must be completed or skipped'),
  validate,
  async (req, res, next) => {
    try {
      const result = await pool.query(
        `WITH a AS (
           UPDATE appointments SET status = $1
           WHERE appointment_id = $2 AND status = 'confirmed'
             AND doctor_id = (SELECT doctor_id FROM doctors WHERE user_id = $3)
           RETURNING appointment_id
         ), t AS (
           UPDATE queue_tickets SET status = $1
           WHERE appointment_id IN (SELECT appointment_id FROM a)
           RETURNING queue_id, token_number
         )
         UPDATE queue_sessions q SET current_token = t.token_number
         FROM t WHERE q.queue_id = t.queue_id
         RETURNING q.current_token`,
        [req.body.status, req.params.id, req.user.user_id]
      );
      if (!result.rows[0]) return res.status(404).json({ message: 'No confirmed appointment found' });
      res.json({ message: 'Status updated' });
    } catch (err) {
      next(err);
    }
  });

router.get('/admin/users', protect, allowRoles('admin'), async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT user_id, name, email, role, is_active FROM users ORDER BY user_id'
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
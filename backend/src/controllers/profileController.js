const pool = require('../config/db');

const FIELDS = 'user_id, name, email, phone, role, created_at';

exports.getProfile = async (req, res, next) => {
  try {
    const result = await pool.query(`SELECT ${FIELDS} FROM users WHERE user_id = $1`, [req.user.user_id]);
    if (!result.rows[0]) return res.status(404).json({ message: 'User not found' });
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, email, phone } = req.body;
    const result = await pool.query(
      `UPDATE users
       SET name = COALESCE($1, name), email = COALESCE($2, email), phone = COALESCE($3, phone)
       WHERE user_id = $4
       RETURNING ${FIELDS}`,
      [name ?? null, email ? email.toLowerCase() : null, phone ?? null, req.user.user_id]
    );
    if (!result.rows[0]) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'Profile updated', user: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ message: 'Email already registered' });
    }
    next(err);
  }
};
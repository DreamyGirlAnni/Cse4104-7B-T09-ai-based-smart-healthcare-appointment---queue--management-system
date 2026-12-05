const jwt = require('jsonwebtoken');
const pool = require('../config/db');

exports.protect = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ message: 'Login required' });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }

  try {
    const result = await pool.query(
      'SELECT role, is_active, token_version FROM users WHERE user_id = $1',
      [payload.user_id]
    );
    const user = result.rows[0];
    if (!user || !user.is_active || user.token_version !== payload.token_version) {
      return res.status(401).json({ message: 'Session ended, please login again' });
    }
    req.user = { user_id: payload.user_id, role: user.role };
    next();
  } catch (err) {
    next(err);
  }
};

exports.allowRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Access denied' });
  }
  next();
};
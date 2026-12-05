const router = require('express').Router();
const { register, login, logout } = require('../controllers/authController');
const { registerRules, loginRules, validate } = require('../validators/authValidator');
const { protect } = require('../middleware/auth');

router.post('/register', registerRules, validate, register);
router.post('/login', loginRules, validate, login);
router.post('/logout', protect, logout);

module.exports = router;
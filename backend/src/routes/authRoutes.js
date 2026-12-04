const router = require('express').Router();
const { register } = require('../controllers/authController');
const { registerRules, validate } = require('../validators/authValidator');

router.post('/register', registerRules, validate, register);

module.exports = router;
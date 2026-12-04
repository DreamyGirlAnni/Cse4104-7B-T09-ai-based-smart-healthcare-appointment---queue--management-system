const router = require('express').Router();
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const { getProfile, updateProfile } = require('../controllers/profileController');
const { validate } = require('../validators/authValidator');

const updateRules = [
  body('name').optional().isString().trim().notEmpty().isLength({ max: 100 })
    .withMessage('Name must be 1 to 100 characters'),
  body('email').optional().isString().trim().isEmail().withMessage('Valid email is required'),
  body('phone').optional().isString().isLength({ max: 20 }).withMessage('Phone is too long'),
];

router.get('/', protect, getProfile);
router.put('/', protect, updateRules, validate, updateProfile);

module.exports = router;
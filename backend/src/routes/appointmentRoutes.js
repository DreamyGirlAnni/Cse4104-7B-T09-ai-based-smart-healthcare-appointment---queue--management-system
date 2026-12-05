const router = require('express').Router();
const { body, param } = require('express-validator');
const { protect, allowRoles } = require('../middleware/auth');
const c = require('../controllers/appointmentController');
const { validate } = require('../validators/authValidator');

const bookRules = [
  body('doctor_id').isInt({ min: 1, max: 2147483647 }).withMessage('Valid doctor_id is required'),
  body('date').isISO8601({ strict: true }).isLength({ min: 10, max: 10 })
    .withMessage('Date must be YYYY-MM-DD'),
  body('time').matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage('Time must be HH:MM'),
];
const idRule = param('id').isInt({ min: 1, max: 2147483647 }).withMessage('Invalid appointment ID');

router.use(protect, allowRoles('patient'));
router.post('/', bookRules, validate, c.book);
router.get('/', c.myAppointments);
router.patch('/:id/cancel', idRule, validate, c.cancel);
router.get('/:id/queue', idRule, validate, c.queueStatus);

module.exports = router;
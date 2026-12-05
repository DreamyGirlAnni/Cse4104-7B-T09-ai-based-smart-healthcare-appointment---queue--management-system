const router = require('express').Router();
const { param } = require('express-validator');
const { listDoctors, getDoctor, getSchedules } = require('../controllers/doctorController');
const { validate } = require('../validators/authValidator');

const idRule = param('doctorId').isInt({ min: 1, max: 2147483647 }).withMessage('Invalid doctor ID');

router.get('/', listDoctors);
router.get('/:doctorId', idRule, validate, getDoctor);
router.get('/:doctorId/schedules', idRule, validate, getSchedules);

module.exports = router;
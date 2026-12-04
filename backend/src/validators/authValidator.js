const { body, validationResult } = require('express-validator');

exports.registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required')
    .isLength({ max: 100 }).withMessage('Name is too long'),
  body('email').trim().isEmail().withMessage('Valid email is required'),
  body('password').isString().isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('phone').optional().isLength({ max: 20 }).withMessage('Phone is too long'),
];

exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array().map((e) => e.msg) });
  }
  next();
};

exports.loginRules = [
  body('email').trim().isEmail().withMessage('Valid email is required'),
  body('password').isString().notEmpty().withMessage('Password is required'),
];
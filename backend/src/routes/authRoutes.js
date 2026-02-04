const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * @route   POST /api/auth/register
 */
router.post(
  '/register',
  [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long'),
    body('firstName').notEmpty().withMessage('First name is required'),
    body('lastName').notEmpty().withMessage('Last name is required'),
    body('role')
      .optional()
      .isIn(['ADMIN', 'STAFF'])
      .withMessage('Role must be either ADMIN or STAFF')
  ],
  authController.register
);

/**
 * @route   POST /api/auth/login
 */
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  authController.login
);

/**
 * @route   GET /api/auth/me
 */
router.get('/me', protect, authController.getMe);

/**
 * @route   POST /api/auth/logout
 * ADD THIS
 */
router.post('/logout', protect, authController.logout);

module.exports = router;
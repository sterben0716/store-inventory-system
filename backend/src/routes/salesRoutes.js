const express = require('express');
const { body } = require('express-validator');
const salesController = require('../controllers/salesController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes require authentication
router.use(protect);

/**
 * @route   GET /api/sales/summary
 * @desc    Get sales summary/statistics
 * @access  Private
 */
router.get('/summary', salesController.getSalesSummary);

/**
 * @route   GET /api/sales/today
 * @desc    Get today's sales
 * @access  Private
 */
router.get('/today', salesController.getTodaySales);

/**
 * @route   GET /api/sales
 * @desc    Get all sales
 * @access  Private
 */
router.get('/', salesController.getAllSales);

/**
 * @route   GET /api/sales/:id
 * @desc    Get sale by ID
 * @access  Private
 */
router.get('/:id', salesController.getSaleById);

/**
 * @route   POST /api/sales
 * @desc    Create new sale (POS)
 * @access  Private
 */
router.post(
  '/',
  [
    body('items')
      .isArray({ min: 1 })
      .withMessage('At least one item is required'),
    body('items.*.productId')
      .isInt()
      .withMessage('Valid product ID is required'),
    body('items.*.quantity')
      .isInt({ min: 1 })
      .withMessage('Quantity must be at least 1'),
    body('discount')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Discount must be a positive number'),
    body('tax')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Tax must be a positive number'),
    body('paymentMethod')
      .optional()
      .isIn(['CASH', 'CARD', 'BANK_TRANSFER', 'MOBILE_MONEY']),
    body('notes')
      .optional()
  ],
  salesController.createSale
);

/**
 * @route   PATCH /api/sales/:id/status
 * @desc    Update sale status
 * @access  Private (Admin only)
 */
router.patch(
  '/:id/status',
  restrictTo('ADMIN'),
  [
    body('status')
      .isIn(['PENDING', 'COMPLETED', 'CANCELLED'])
      .withMessage('Invalid status')
  ],
  salesController.updateSaleStatus
);

module.exports = router;
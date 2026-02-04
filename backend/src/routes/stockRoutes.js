const express = require('express');
const { body } = require('express-validator');
const stockController = require('../controllers/stockController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes require authentication
router.use(protect);

/**
 * @route   GET /api/stocks/alerts/low
 * @desc    Get low stock items
 * @access  Private
 */
router.get('/alerts/low', stockController.getLowStocks);

/**
 * @route   GET /api/stocks
 * @desc    Get all stocks
 * @access  Private
 */
router.get('/', stockController.getAllStocks);

/**
 * @route   GET /api/stocks/:id
 * @desc    Get stock by ID
 * @access  Private
 */
router.get('/:id', stockController.getStockById);

/**
 * @route   POST /api/stocks
 * @desc    Add new stock
 * @access  Private (Admin only)
 */
router.post(
  '/',
  restrictTo('ADMIN'),
  [
    body('name').notEmpty().withMessage('Stock name is required'),
    body('unit').notEmpty().withMessage('Unit is required (e.g., pcs, kg, liters)'),
    body('quantity')
      .isFloat({ min: 0 })
      .withMessage('Quantity must be a positive number'),
    body('costPerUnit')
      .isFloat({ min: 0 })
      .withMessage('Cost per unit must be a positive number')
  ],
  stockController.addStock
);

/**
 * @route   PUT /api/stocks/:id
 * @desc    Update stock
 * @access  Private (Admin only)
 */
router.put(
  '/:id',
  restrictTo('ADMIN'),
  [
    body('name').optional().notEmpty().withMessage('Stock name cannot be empty'),
    body('unit').optional().notEmpty().withMessage('Unit cannot be empty'),
    body('quantity')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Quantity must be a positive number'),
    body('costPerUnit')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Cost per unit must be a positive number')
  ],
  stockController.updateStock
);

/**
 * @route   DELETE /api/stocks/:id
 * @desc    Delete stock
 * @access  Private (Admin only)
 */
router.delete('/:id', restrictTo('ADMIN'), stockController.deleteStock);

/**
 * @route   POST /api/stocks/:id/adjust
 * @desc    Adjust stock quantity
 * @access  Private
 */
router.post(
  '/:id/adjust',
  [
    body('type')
      .isIn(['ADD', 'REDUCE'])
      .withMessage('Type must be either ADD or REDUCE'),
    body('quantity')
      .isFloat({ min: 0.001 })
      .withMessage('Quantity must be a positive number'),
    body('notes').optional()
  ],
  stockController.adjustStockQuantity
);

module.exports = router;
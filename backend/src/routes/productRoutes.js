const express = require('express');
const { body } = require('express-validator');
const productController = require('../controllers/productController');
const { protect, restrictTo } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes require authentication
router.use(protect);

/**
 * @route   GET /api/products
 * @desc    Get all products
 * @access  Private
 */
router.get('/', productController.getAllProducts);

/**
 * @route   GET /api/products/:id
 * @desc    Get product by ID
 * @access  Private
 */
router.get('/:id', productController.getProductById);

/**
 * @route   GET /api/products/:id/availability
 * @desc    Check product availability
 * @access  Private
 */
router.get('/:id/availability', productController.checkProductAvailability);

/**
 * @route   POST /api/products
 * @desc    Create new product with recipe
 * @access  Private (Admin only)
 */
router.post(
  '/',
  restrictTo('ADMIN'),
  [
    body('name').notEmpty().withMessage('Product name is required'),
    body('description').optional(),
    body('sellingPrice')
      .isFloat({ min: 0 })
      .withMessage('Selling price must be a positive number'),
    body('recipe')
      .isArray({ min: 1 })
      .withMessage('Recipe is required and must contain at least one ingredient'),
    body('recipe.*.stockId')
      .isInt()
      .withMessage('Valid stock ID is required'),
    body('recipe.*.quantityNeeded')
      .isFloat({ min: 0.001 })
      .withMessage('Quantity needed must be a positive number')
  ],
  productController.createProduct
);

/**
 * @route   PUT /api/products/:id
 * @desc    Update product
 * @access  Private (Admin only)
 */
router.put(
  '/:id',
  restrictTo('ADMIN'),
  [
    body('name').optional().notEmpty().withMessage('Product name cannot be empty'),
    body('description').optional(),
    body('sellingPrice')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Selling price must be a positive number'),
    body('isAvailable')
      .optional()
      .isBoolean()
      .withMessage('isAvailable must be a boolean'),
    body('recipe')
      .optional()
      .isArray({ min: 1 })
      .withMessage('Recipe must contain at least one ingredient'),
    body('recipe.*.stockId')
      .optional()
      .isInt()
      .withMessage('Valid stock ID is required'),
    body('recipe.*.quantityNeeded')
      .optional()
      .isFloat({ min: 0.001 })
      .withMessage('Quantity needed must be a positive number')
  ],
  productController.updateProduct
);

/**
 * @route   DELETE /api/products/:id
 * @desc    Delete product
 * @access  Private (Admin only)
 */
router.delete('/:id', restrictTo('ADMIN'), productController.deleteProduct);

module.exports = router;
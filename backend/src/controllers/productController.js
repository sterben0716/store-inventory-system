const productService = require('../services/productService');
const { validationResult } = require('express-validator');

/**
 * @desc    Get all products
 * @route   GET /api/products
 * @access  Private
 */
const getAllProducts = async (req, res, next) => {
  try {
    const products = await productService.getAllProducts();

    res.status(200).json({
      status: 'success',
      results: products.length,
      data: { products }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get product by ID
 * @route   GET /api/products/:id
 * @access  Private
 */
const getProductById = async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.params.id);

    res.status(200).json({
      status: 'success',
      data: { product }
    });
  } catch (error) {
    if (error.message === 'Product not found') {
      return res.status(404).json({
        status: 'error',
        message: error.message
      });
    }
    next(error);
  }
};

/**
 * @desc    Create new product with recipe
 * @route   POST /api/products
 * @access  Private (Admin only)
 */
const createProduct = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        errors: errors.array()
      });
    }

    const product = await productService.createProduct(req.body);

    res.status(201).json({
      status: 'success',
      message: 'Product created successfully',
      data: { product }
    });
  } catch (error) {
    if (error.message.includes('not found')) {
      return res.status(404).json({
        status: 'error',
        message: error.message
      });
    }
    next(error);
  }
};

/**
 * @desc    Update product
 * @route   PUT /api/products/:id
 * @access  Private (Admin only)
 */
const updateProduct = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        errors: errors.array()
      });
    }

    const product = await productService.updateProduct(req.params.id, req.body);

    res.status(200).json({
      status: 'success',
      message: 'Product updated successfully',
      data: { product }
    });
  } catch (error) {
    if (error.message.includes('not found')) {
      return res.status(404).json({
        status: 'error',
        message: error.message
      });
    }
    next(error);
  }
};

/**
 * @desc    Delete product
 * @route   DELETE /api/products/:id
 * @access  Private (Admin only)
 */
const deleteProduct = async (req, res, next) => {
  try {
    const result = await productService.deleteProduct(req.params.id);

    res.status(200).json({
      status: 'success',
      message: result.message
    });
  } catch (error) {
    if (error.message === 'Product not found') {
      return res.status(404).json({
        status: 'error',
        message: error.message
      });
    }
    if (error.message.includes('Cannot delete')) {
      return res.status(400).json({
        status: 'error',
        message: error.message
      });
    }
    next(error);
  }
};

/**
 * @desc    Check product availability
 * @route   GET /api/products/:id/availability
 * @access  Private
 */
const checkProductAvailability = async (req, res, next) => {
  try {
    const quantity = req.query.quantity || 1;
    const availability = await productService.checkProductAvailability(
      req.params.id, 
      parseInt(quantity)
    );

    res.status(200).json({
      status: 'success',
      data: availability
    });
  } catch (error) {
    if (error.message === 'Product not found') {
      return res.status(404).json({
        status: 'error',
        message: error.message
      });
    }
    next(error);
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  checkProductAvailability
};
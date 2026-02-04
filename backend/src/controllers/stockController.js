const stockService = require('../services/stockService');
const { validationResult } = require('express-validator');

/**
 * @desc    Get all stocks
 * @route   GET /api/stocks
 * @access  Private
 */
const getAllStocks = async (req, res, next) => {
  try {
    const stocks = await stockService.getAllStocks();

    res.status(200).json({
      status: 'success',
      results: stocks.length,
      data: { stocks }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get stock by ID
 * @route   GET /api/stocks/:id
 * @access  Private
 */
const getStockById = async (req, res, next) => {
  try {
    const stock = await stockService.getStockById(req.params.id);

    res.status(200).json({
      status: 'success',
      data: { stock }
    });
  } catch (error) {
    if (error.message === 'Stock not found') {
      return res.status(404).json({
        status: 'error',
        message: error.message
      });
    }
    next(error);
  }
};

/**
 * @desc    Add new stock
 * @route   POST /api/stocks
 * @access  Private (Admin only)
 */
const addStock = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        errors: errors.array()
      });
    }

    const stock = await stockService.addStock(req.body);

    res.status(201).json({
      status: 'success',
      message: 'Stock added successfully',
      data: { stock }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update stock
 * @route   PUT /api/stocks/:id
 * @access  Private (Admin only)
 */
const updateStock = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        errors: errors.array()
      });
    }

    const stock = await stockService.updateStock(req.params.id, req.body);

    res.status(200).json({
      status: 'success',
      message: 'Stock updated successfully',
      data: { stock }
    });
  } catch (error) {
    if (error.message === 'Stock not found') {
      return res.status(404).json({
        status: 'error',
        message: error.message
      });
    }
    next(error);
  }
};

/**
 * @desc    Delete stock
 * @route   DELETE /api/stocks/:id
 * @access  Private (Admin only)
 */
const deleteStock = async (req, res, next) => {
  try {
    const result = await stockService.deleteStock(req.params.id);

    res.status(200).json({
      status: 'success',
      message: result.message
    });
  } catch (error) {
    if (error.message === 'Stock not found') {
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
 * @desc    Adjust stock quantity
 * @route   POST /api/stocks/:id/adjust
 * @access  Private
 */
const adjustStockQuantity = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        errors: errors.array()
      });
    }

    const stock = await stockService.adjustStockQuantity(req.params.id, req.body);

    res.status(200).json({
      status: 'success',
      message: 'Stock quantity adjusted successfully',
      data: { stock }
    });
  } catch (error) {
    if (error.message === 'Stock not found') {
      return res.status(404).json({
        status: 'error',
        message: error.message
      });
    }
    if (error.message.includes('Insufficient') || error.message.includes('Invalid')) {
      return res.status(400).json({
        status: 'error',
        message: error.message
      });
    }
    next(error);
  }
};

/**
 * @desc    Get low stock items
 * @route   GET /api/stocks/alerts/low
 * @access  Private
 */
const getLowStocks = async (req, res, next) => {
  try {
    const threshold = req.query.threshold || 10;
    const stocks = await stockService.getLowStocks(parseFloat(threshold));

    res.status(200).json({
      status: 'success',
      results: stocks.length,
      data: { stocks }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllStocks,
  getStockById,
  addStock,
  updateStock,
  deleteStock,
  adjustStockQuantity,
  getLowStocks
};
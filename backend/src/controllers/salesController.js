const salesService = require('../services/salesService');
const { validationResult } = require('express-validator');

/**
 * @desc    Get all sales
 * @route   GET /api/sales
 * @access  Private
 */
const getAllSales = async (req, res, next) => {
  try {
    const { status, startDate, endDate, customerId } = req.query;
    const sales = await salesService.getAllSales({ status, startDate, endDate, customerId });

    res.status(200).json({
      status: 'success',
      results: sales.length,
      data: { sales }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get today's sales
 * @route   GET /api/sales/today
 * @access  Private
 */
const getTodaySales = async (req, res, next) => {
  try {
    const sales = await salesService.getTodaySales();

    res.status(200).json({
      status: 'success',
      results: sales.length,
      data: { sales }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get sale by ID
 * @route   GET /api/sales/:id
 * @access  Private
 */
const getSaleById = async (req, res, next) => {
  try {
    const sale = await salesService.getSaleById(req.params.id);

    res.status(200).json({
      status: 'success',
      data: { sale }
    });
  } catch (error) {
    if (error.message === 'Sale not found') {
      return res.status(404).json({
        status: 'error',
        message: error.message
      });
    }
    next(error);
  }
};

/**
 * @desc    Create new sale (POS)
 * @route   POST /api/sales
 * @access  Private
 */
const createSale = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        errors: errors.array()
      });
    }

    const sale = await salesService.createSale(req.body, req.user.id);

    res.status(201).json({
      status: 'success',
      message: 'Sale created successfully',
      data: { sale }
    });
  } catch (error) {
    if (error.message.includes('not found') || 
        error.message.includes('not available') || 
        error.message.includes('Insufficient stock')) {
      return res.status(400).json({
        status: 'error',
        message: error.message
      });
    }
    next(error);
  }
};

/**
 * @desc    Update sale status
 * @route   PATCH /api/sales/:id/status
 * @access  Private (Admin only)
 */
const updateSaleStatus = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        errors: errors.array()
      });
    }

    const sale = await salesService.updateSaleStatus(req.params.id, req.body.status);

    res.status(200).json({
      status: 'success',
      message: 'Sale status updated successfully',
      data: { sale }
    });
  } catch (error) {
    if (error.message === 'Sale not found') {
      return res.status(404).json({
        status: 'error',
        message: error.message
      });
    }
    next(error);
  }
};

/**
 * @desc    Get sales summary
 * @route   GET /api/sales/summary
 * @access  Private
 */
const getSalesSummary = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const summary = await salesService.getSalesSummary(startDate, endDate);

    res.status(200).json({
      status: 'success',
      data: { summary }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllSales,
  getTodaySales,
  getSaleById,
  createSale,
  updateSaleStatus,
  getSalesSummary
};
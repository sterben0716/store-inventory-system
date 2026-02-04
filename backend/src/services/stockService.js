const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Get all stocks
 */
const getAllStocks = async () => {
  return await prisma.stock.findMany({
    orderBy: {
      name: 'asc'
    }
  });
};

/**
 * Get stock by ID
 */
const getStockById = async (id) => {
  const stock = await prisma.stock.findUnique({
    where: { id: parseInt(id) },
    include: {
      productRecipes: {
        include: {
          product: {
            select: {
              id: true,
              name: true
            }
          }
        }
      }
    }
  });

  if (!stock) {
    throw new Error('Stock not found');
  }

  return stock;
};

/**
 * Add new stock
 */
const addStock = async (stockData) => {
  const { name, unit, quantity, costPerUnit } = stockData;

  return await prisma.stock.create({
    data: {
      name,
      unit,
      quantity: parseFloat(quantity),
      costPerUnit: parseFloat(costPerUnit)
    }
  });
};

/**
 * Update stock
 */
const updateStock = async (id, stockData) => {
  const { name, unit, quantity, costPerUnit } = stockData;

  const stock = await prisma.stock.findUnique({
    where: { id: parseInt(id) }
  });

  if (!stock) {
    throw new Error('Stock not found');
  }

  return await prisma.stock.update({
    where: { id: parseInt(id) },
    data: {
      ...(name && { name }),
      ...(unit && { unit }),
      ...(quantity !== undefined && { quantity: parseFloat(quantity) }),
      ...(costPerUnit !== undefined && { costPerUnit: parseFloat(costPerUnit) })
    }
  });
};

/**
 * Delete stock
 */
const deleteStock = async (id) => {
  const stock = await prisma.stock.findUnique({
    where: { id: parseInt(id) },
    include: {
      _count: {
        select: { productRecipes: true }
      }
    }
  });

  if (!stock) {
    throw new Error('Stock not found');
  }

  if (stock._count.productRecipes > 0) {
    throw new Error('Cannot delete stock that is used in product recipes');
  }

  await prisma.stock.delete({
    where: { id: parseInt(id) }
  });

  return { message: 'Stock deleted successfully' };
};

/**
 * Adjust stock quantity
 */
const adjustStockQuantity = async (id, adjustment) => {
  const { quantity, type, notes } = adjustment;

  const stock = await prisma.stock.findUnique({
    where: { id: parseInt(id) }
  });

  if (!stock) {
    throw new Error('Stock not found');
  }

  const qty = parseFloat(quantity);
  let newQuantity;

  if (type === 'ADD') {
    newQuantity = parseFloat(stock.quantity) + qty;
  } else if (type === 'REDUCE') {
    newQuantity = parseFloat(stock.quantity) - qty;
    if (newQuantity < 0) {
      throw new Error('Insufficient stock quantity');
    }
  } else {
    throw new Error('Invalid adjustment type. Use ADD or REDUCE');
  }

  return await prisma.stock.update({
    where: { id: parseInt(id) },
    data: {
      quantity: newQuantity
    }
  });
};

/**
 * Get low stock items
 */
const getLowStocks = async (threshold = 10) => {
  return await prisma.stock.findMany({
    where: {
      quantity: {
        lte: threshold
      }
    },
    orderBy: {
      quantity: 'asc'
    }
  });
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
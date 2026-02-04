const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Generate unique sale number (format: SALE-YYYYMMDD-XXXX)
 */
const generateSaleNumber = async () => {
  const today = new Date();
  const dateStr = today.toISOString().split('T')[0].replace(/-/g, '');
  
  const lastSale = await prisma.sale.findFirst({
    where: {
      saleNumber: {
        startsWith: `SALE-${dateStr}`
      }
    },
    orderBy: {
      saleNumber: 'desc'
    }
  });

  let sequence = 1;
  if (lastSale) {
    const lastSequence = parseInt(lastSale.saleNumber.split('-')[2]);
    sequence = lastSequence + 1;
  }

  return `SALE-${dateStr}-${sequence.toString().padStart(4, '0')}`;
};

/**
 * Get all sales with filters
 */
const getAllSales = async (filters = {}) => {
  const { status, startDate, endDate, customerId } = filters;

  const where = {
    ...(status && { status }),
    ...(customerId && { customerId: parseInt(customerId) }),
    ...(startDate || endDate ? {
      createdAt: {
        ...(startDate && { gte: new Date(startDate) }),
        ...(endDate && { lte: new Date(endDate) })
      }
    } : {})
  };

  return await prisma.sale.findMany({
    where,
    include: {
      customer: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true
        }
      },
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true
        }
      },
      saleItems: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              sellingPrice: true
            }
          }
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
};

/**
 * Get sale by ID
 */
const getSaleById = async (id) => {
  const sale = await prisma.sale.findUnique({
    where: { id: parseInt(id) },
    include: {
      customer: true,
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true
        }
      },
      saleItems: {
        include: {
          product: {
            include: {
              recipe: {
                include: {
                  stock: true
                }
              }
            }
          }
        }
      }
    }
  });

  if (!sale) {
    throw new Error('Sale not found');
  }

  return sale;
};

/**
 * Create new sale (POS Transaction)
 */
const createSale = async (saleData, userId) => {
  const { customerId, items, discount, tax, paymentMethod, notes } = saleData;

  // Customer is now completely optional - skip validation
  // For walk-in customers, customerId will be null


  // Step 1: Validate all products exist and are available
  const productDetails = [];
  for (const item of items) {
    const product = await prisma.product.findUnique({
      where: { id: parseInt(item.productId) },
      include: {
        recipe: {
          include: {
            stock: true
          }
        }
      }
    });

    if (!product) {
      throw new Error(`Product with ID ${item.productId} not found`);
    }

    if (!product.isAvailable) {
      throw new Error(`Product "${product.name}" is not available`);
    }

    productDetails.push({
      ...item,
      product: product
    });
  }

  // Step 2: Check stock availability for all recipes
  const stockRequirements = {};

  for (const item of productDetails) {
    const quantity = parseInt(item.quantity);

    for (const recipeItem of item.product.recipe) {
      const stockId = recipeItem.stockId;
      const requiredQty = parseFloat(recipeItem.quantityNeeded) * quantity;

      if (stockRequirements[stockId]) {
        stockRequirements[stockId].totalRequired += requiredQty;
      } else {
        stockRequirements[stockId] = {
          stockName: recipeItem.stock.name,
          unit: recipeItem.stock.unit,
          totalRequired: requiredQty,
          available: parseFloat(recipeItem.stock.quantity)
        };
      }
    }
  }

  // Check if we have enough stock
  const insufficientStocks = [];
  for (const [stockId, requirement] of Object.entries(stockRequirements)) {
    if (requirement.available < requirement.totalRequired) {
      insufficientStocks.push({
        stockName: requirement.stockName,
        required: requirement.totalRequired,
        available: requirement.available,
        shortage: requirement.totalRequired - requirement.available,
        unit: requirement.unit
      });
    }
  }

  if (insufficientStocks.length > 0) {
    const errorMessage = insufficientStocks
      .map(s => `${s.stockName}: need ${s.required}${s.unit}, only ${s.available}${s.unit} available`)
      .join('; ');
    throw new Error(`Insufficient stock: ${errorMessage}`);
  }

  // Step 3: Calculate totals
  let totalAmount = 0;
  const processedItems = [];

  for (const item of productDetails) {
    const product = item.product;
    const quantity = parseInt(item.quantity);
    const unitPrice = parseFloat(product.sellingPrice);
    const subtotal = unitPrice * quantity;

    totalAmount += subtotal;

    processedItems.push({
      productId: parseInt(item.productId),
      quantity: quantity,
      unitPrice: unitPrice,
      subtotal: subtotal
    });
  }

  const discountAmount = parseFloat(discount) || 0;
  const taxAmount = parseFloat(tax) || 0;
  const netAmount = totalAmount - discountAmount + taxAmount;

  // Step 4: Generate sale number
  const saleNumber = await generateSaleNumber();

  // Step 5: Create sale and deduct stocks (Transaction)
  const sale = await prisma.$transaction(async (tx) => {
    // Create sale record
    const newSale = await tx.sale.create({
      data: {
        saleNumber,
        customerId: customerId ? parseInt(customerId) : null,
        userId: parseInt(userId),
        totalAmount,
        discount: discountAmount,
        tax: taxAmount,
        netAmount,
        paymentMethod: paymentMethod || 'CASH',
        status: 'COMPLETED',
        notes,
        saleItems: {
          create: processedItems
        }
      },
      include: {
        saleItems: {
          include: {
            product: {
              include: {
                recipe: true
              }
            }
          }
        }
      }
    });

    // Deduct stocks based on recipes
    for (const saleItem of newSale.saleItems) {
      const product = await tx.product.findUnique({
        where: { id: saleItem.productId },
        include: {
          recipe: true
        }
      });

      for (const recipeItem of product.recipe) {
        const deductQty = parseFloat(recipeItem.quantityNeeded) * saleItem.quantity;

        await tx.stock.update({
          where: { id: recipeItem.stockId },
          data: {
            quantity: {
              decrement: deductQty
            }
          }
        });
      }
    }

    return newSale;
  });

  // Return complete sale data
  return await getSaleById(sale.id);
};

/**
 * Update sale status
 */
const updateSaleStatus = async (id, status) => {
  const sale = await prisma.sale.findUnique({
    where: { id: parseInt(id) },
    include: {
      saleItems: {
        include: {
          product: {
            include: {
              recipe: true
            }
          }
        }
      }
    }
  });

  if (!sale) {
    throw new Error('Sale not found');
  }

  // If cancelling a completed sale, restore stock
  if (status === 'CANCELLED' && sale.status === 'COMPLETED') {
    await prisma.$transaction(async (tx) => {
      // Update sale status
      await tx.sale.update({
        where: { id: parseInt(id) },
        data: { status: 'CANCELLED' }
      });

      // Restore stock based on recipes
      for (const saleItem of sale.saleItems) {
        for (const recipeItem of saleItem.product.recipe) {
          const restoreQty = parseFloat(recipeItem.quantityNeeded) * saleItem.quantity;

          await tx.stock.update({
            where: { id: recipeItem.stockId },
            data: {
              quantity: {
                increment: restoreQty
              }
            }
          });
        }
      }
    });
  } else {
    await prisma.sale.update({
      where: { id: parseInt(id) },
      data: { status }
    });
  }

  return await getSaleById(id);
};

/**
 * Get sales summary/statistics
 */
const getSalesSummary = async (startDate, endDate) => {
  const where = {
    status: 'COMPLETED',
    ...(startDate || endDate ? {
      createdAt: {
        ...(startDate && { gte: new Date(startDate) }),
        ...(endDate && { lte: new Date(endDate) })
      }
    } : {})
  };

  const sales = await prisma.sale.findMany({
    where,
    select: {
      netAmount: true,
      totalAmount: true,
      discount: true,
      tax: true,
      createdAt: true
    }
  });

  const totalSales = sales.length;
  const totalRevenue = sales.reduce((sum, sale) => sum + parseFloat(sale.netAmount), 0);
  const totalDiscount = sales.reduce((sum, sale) => sum + parseFloat(sale.discount), 0);
  const totalTax = sales.reduce((sum, sale) => sum + parseFloat(sale.tax), 0);

  // Get top selling products
  const topProducts = await prisma.saleItem.groupBy({
    by: ['productId'],
    _sum: {
      quantity: true,
      subtotal: true
    },
    orderBy: {
      _sum: {
        quantity: 'desc'
      }
    },
    take: 5
  });

  const topProductsWithNames = await Promise.all(
    topProducts.map(async (item) => {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        select: { name: true }
      });
      return {
        productId: item.productId,
        productName: product.name,
        totalQuantitySold: item._sum.quantity,
        totalRevenue: parseFloat(item._sum.subtotal)
      };
    })
  );

  return {
    totalSales,
    totalRevenue,
    totalDiscount,
    totalTax,
    averageSaleValue: totalSales > 0 ? totalRevenue / totalSales : 0,
    topProducts: topProductsWithNames
  };
};

/**
 * Get today's sales
 */
const getTodaySales = async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  return await getAllSales({
    startDate: today.toISOString(),
    endDate: tomorrow.toISOString()
  });
};

module.exports = {
  getAllSales,
  getSaleById,
  createSale,
  updateSaleStatus,
  getSalesSummary,
  getTodaySales
};
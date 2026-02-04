const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Get all products
 */
const getAllProducts = async () => {
  return await prisma.product.findMany({
    include: {
      recipe: {
        include: {
          stock: {
            select: {
              id: true,
              name: true,
              unit: true,
              quantity: true
            }
          }
        }
      }
    },
    orderBy: {
      name: 'asc'
    }
  });
};

/**
 * Get product by ID
 */
const getProductById = async (id) => {
  const product = await prisma.product.findUnique({
    where: { id: parseInt(id) },
    include: {
      recipe: {
        include: {
          stock: true
        }
      }
    }
  });

  if (!product) {
    throw new Error('Product not found');
  }

  return product;
};

/**
 * Create new product with recipe
 */
const createProduct = async (productData) => {
  const { name, description, sellingPrice, recipe } = productData;

  // Validate all stocks exist
  for (const item of recipe) {
    const stock = await prisma.stock.findUnique({
      where: { id: parseInt(item.stockId) }
    });

    if (!stock) {
      throw new Error(`Stock with ID ${item.stockId} not found`);
    }
  }

  return await prisma.product.create({
    data: {
      name,
      description,
      sellingPrice: parseFloat(sellingPrice),
      recipe: {
        create: recipe.map(item => ({
          stockId: parseInt(item.stockId),
          quantityNeeded: parseFloat(item.quantityNeeded)
        }))
      }
    },
    include: {
      recipe: {
        include: {
          stock: true
        }
      }
    }
  });
};

/**
 * Update product
 */
const updateProduct = async (id, productData) => {
  const { name, description, sellingPrice, isAvailable, recipe } = productData;

  const product = await prisma.product.findUnique({
    where: { id: parseInt(id) }
  });

  if (!product) {
    throw new Error('Product not found');
  }

  // If recipe is being updated
  if (recipe) {
    // Validate all stocks exist
    for (const item of recipe) {
      const stock = await prisma.stock.findUnique({
        where: { id: parseInt(item.stockId) }
      });

      if (!stock) {
        throw new Error(`Stock with ID ${item.stockId} not found`);
      }
    }

    // Delete old recipe and create new one
    await prisma.productRecipe.deleteMany({
      where: { productId: parseInt(id) }
    });
  }

  return await prisma.product.update({
    where: { id: parseInt(id) },
    data: {
      ...(name && { name }),
      ...(description !== undefined && { description }),
      ...(sellingPrice && { sellingPrice: parseFloat(sellingPrice) }),
      ...(isAvailable !== undefined && { isAvailable }),
      ...(recipe && {
        recipe: {
          create: recipe.map(item => ({
            stockId: parseInt(item.stockId),
            quantityNeeded: parseFloat(item.quantityNeeded)
          }))
        }
      })
    },
    include: {
      recipe: {
        include: {
          stock: true
        }
      }
    }
  });
};

/**
 * Delete product
 */
const deleteProduct = async (id) => {
  const product = await prisma.product.findUnique({
    where: { id: parseInt(id) },
    include: {
      _count: {
        select: { saleItems: true }
      }
    }
  });

  if (!product) {
    throw new Error('Product not found');
  }

  if (product._count.saleItems > 0) {
    throw new Error('Cannot delete product that has sales records');
  }

  await prisma.product.delete({
    where: { id: parseInt(id) }
  });

  return { message: 'Product deleted successfully' };
};

/**
 * Check if product can be made (enough stock)
 */
const checkProductAvailability = async (id, quantity = 1) => {
  const product = await prisma.product.findUnique({
    where: { id: parseInt(id) },
    include: {
      recipe: {
        include: {
          stock: true
        }
      }
    }
  });

  if (!product) {
    throw new Error('Product not found');
  }

  const insufficientStocks = [];

  for (const recipeItem of product.recipe) {
    const requiredQty = parseFloat(recipeItem.quantityNeeded) * quantity;
    const availableQty = parseFloat(recipeItem.stock.quantity);

    if (availableQty < requiredQty) {
      insufficientStocks.push({
        stockName: recipeItem.stock.name,
        required: requiredQty,
        available: availableQty,
        shortage: requiredQty - availableQty,
        unit: recipeItem.stock.unit
      });
    }
  }

  return {
    canMake: insufficientStocks.length === 0,
    insufficientStocks
  };
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  checkProductAvailability
};
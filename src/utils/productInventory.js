const OUT_OF_STOCK_STATUSES = new Set(['out of stock', 'out_of_stock', 'sold out']);
const AVAILABLE_STATUSES = new Set([
  'in stock',
  'limited stock',
  'low stock',
  'available',
  'in-stock'
]);

export const getProductInventory = (product) => {
  const rawQuantity = product?.stockQuantity
    ?? product?.stock
    ?? product?.availableStock
    ?? product?.quantity;
  const hasQuantity = rawQuantity !== null
    && rawQuantity !== undefined
    && rawQuantity !== '';
  const quantity = hasQuantity ? Number(rawQuantity) : null;
  const validQuantity = quantity !== null && Number.isFinite(quantity);
  const savedStatus = String(product?.stockStatus || '').trim();
  const normalizedStatus = savedStatus.toLowerCase();

  const inStock = validQuantity
    ? quantity > 0
    : AVAILABLE_STATUSES.has(normalizedStatus)
      ? true
      : OUT_OF_STOCK_STATUSES.has(normalizedStatus)
        ? false
        : product?.inStock === true;

  return {
    inStock,
    quantity: validQuantity ? Math.max(0, quantity) : null,
    status: inStock && OUT_OF_STOCK_STATUSES.has(normalizedStatus)
      ? 'In Stock'
      : savedStatus || (inStock ? 'In Stock' : 'Out of Stock')
  };
};

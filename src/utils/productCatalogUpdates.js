const PRODUCT_CATALOG_UPDATED_EVENT = 'storefront:products-updated';
const PRODUCT_CATALOG_UPDATED_KEY = 'storefront:products-updated-at';

export const notifyProductCatalogUpdated = () => {
  window.dispatchEvent(new Event(PRODUCT_CATALOG_UPDATED_EVENT));
  try {
    localStorage.setItem(PRODUCT_CATALOG_UPDATED_KEY, String(Date.now()));
  } catch (error) {
    console.error('Could not notify other tabs about product changes:', error);
  }
};

export const subscribeToProductCatalogUpdates = (callback) => {
  const handleStorage = (event) => {
    if (event.key === PRODUCT_CATALOG_UPDATED_KEY) callback();
  };
  const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') callback();
  };

  window.addEventListener(PRODUCT_CATALOG_UPDATED_EVENT, callback);
  window.addEventListener('storage', handleStorage);
  window.addEventListener('focus', callback);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  return () => {
    window.removeEventListener(PRODUCT_CATALOG_UPDATED_EVENT, callback);
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener('focus', callback);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  };
};

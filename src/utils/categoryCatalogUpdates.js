const CATEGORY_CATALOG_UPDATED_EVENT = 'storefront:categories-updated';
const CATEGORY_CATALOG_UPDATED_KEY = 'storefront:categories-updated-at';

export const notifyCategoryCatalogUpdated = () => {
  window.dispatchEvent(new Event(CATEGORY_CATALOG_UPDATED_EVENT));
  try {
    localStorage.setItem(CATEGORY_CATALOG_UPDATED_KEY, String(Date.now()));
  } catch (error) {
    console.error('Could not notify other tabs about category changes:', error);
  }
};

export const subscribeToCategoryCatalogUpdates = (callback) => {
  const handleStorage = (event) => {
    if (event.key === CATEGORY_CATALOG_UPDATED_KEY) callback();
  };

  window.addEventListener(CATEGORY_CATALOG_UPDATED_EVENT, callback);
  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener(CATEGORY_CATALOG_UPDATED_EVENT, callback);
    window.removeEventListener('storage', handleStorage);
  };
};

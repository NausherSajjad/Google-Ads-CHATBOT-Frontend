export interface AccountData {
  selectedCustomer: string;
  selectedSubAccount: string;
  customerIds: string[];
  subAccounts: Array<{ customer_id: string; name?: string }>;
}

let cachedAccountData: AccountData | null = null;

const isBrowser = () => typeof window !== 'undefined' && typeof localStorage !== 'undefined';

// Get account data from cache or localStorage
export const getAccountData = (): AccountData => {
  if (!cachedAccountData) {
    try {
      if (!isBrowser()) {
        // SSR-safe defaults
        return {
          selectedCustomer: '',
          selectedSubAccount: '',
          customerIds: [],
          subAccounts: []
        };
      }
      cachedAccountData = {
        selectedCustomer: localStorage.getItem('selectedCustomer') || '',
        selectedSubAccount: localStorage.getItem('selectedSubAccount') || '',
        customerIds: JSON.parse(localStorage.getItem('cachedCustomerIds') || '[]'),
        subAccounts: JSON.parse(localStorage.getItem('cachedSubAccounts') || '[]')
      };
    } catch (error) {
      console.warn('Error loading cached account data:', error);
      cachedAccountData = {
        selectedCustomer: '',
        selectedSubAccount: '',
        customerIds: [],
        subAccounts: []
      };
    }
  }
  return cachedAccountData;
};

// Update account data in cache and localStorage
export const updateAccountData = (updates: Partial<AccountData>) => {
  const currentData = getAccountData();
  cachedAccountData = { ...currentData, ...updates };
  
  try {
    if (!isBrowser()) return;
    // Update localStorage
    if (updates.selectedCustomer !== undefined) {
      if (updates.selectedCustomer) {
        localStorage.setItem('selectedCustomer', updates.selectedCustomer);
      } else {
        localStorage.removeItem('selectedCustomer');
      }
    }
    
    if (updates.selectedSubAccount !== undefined) {
      if (updates.selectedSubAccount) {
        localStorage.setItem('selectedSubAccount', updates.selectedSubAccount);
      } else {
        localStorage.removeItem('selectedSubAccount');
      }
    }
    
    if (updates.customerIds !== undefined) {
      localStorage.setItem('cachedCustomerIds', JSON.stringify(updates.customerIds));
    }
    
    if (updates.subAccounts !== undefined) {
      localStorage.setItem('cachedSubAccounts', JSON.stringify(updates.subAccounts));
    }
    
    // Broadcast change to other components/tabs
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('accountDataChanged', {
        detail: cachedAccountData
      }));
    }
    
  } catch (error) {
    console.warn('Error updating account data:', error);
  }
};

// Cache customer-specific sub accounts
export const cacheSubAccountsForCustomer = (customerId: string, subAccounts: Array<{ customer_id: string; name?: string }>) => {
  try {
    if (!isBrowser()) return;
    const cacheKey = `cachedSubAccounts_${customerId}`;
    localStorage.setItem(cacheKey, JSON.stringify(subAccounts));
    updateAccountData({ subAccounts });
  } catch (error) {
    console.warn('Error caching sub accounts:', error);
  }
};

// Get cached sub accounts for specific customer
export const getCachedSubAccounts = (customerId: string): Array<{ customer_id: string; name?: string }> => {
  try {
    if (!isBrowser()) return [];
    const cacheKey = `cachedSubAccounts_${customerId}`;
    const cached = localStorage.getItem(cacheKey);
    return cached ? JSON.parse(cached) : [];
  } catch (error) {
    console.warn('Error getting cached sub accounts:', error);
    return [];
  }
};

// Clear all cached data
export const clearAccountCache = () => {
  try {
    if (!isBrowser()) return;
    localStorage.removeItem('cachedCustomerIds');
    
    // Remove all customer-specific sub account caches
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('cachedSubAccounts_')) {
        localStorage.removeItem(key);
      }
    });
    
    // Reset in-memory cache
    cachedAccountData = null;
    
    // Broadcast cache clear event
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('accountCacheCleared'));
    }
    
  } catch (error) {
    console.warn('Error clearing account cache:', error);
  }
};

// Sync account data from localStorage (useful for cross-tab updates)
export const syncAccountData = (): AccountData => {
  cachedAccountData = null; // Force refresh from localStorage
  return getAccountData();
};

// Check if required account data is available
export const hasRequiredAccountData = (): boolean => {
  const data = getAccountData();
  return !!(data.selectedCustomer && data.selectedSubAccount);
};

// Get API ready account IDs
export const getApiAccountIds = (): { mccId: string; customerId: string } | null => {
  const data = getAccountData();
  if (!data.selectedCustomer || !data.selectedSubAccount) {
    return null;
  }
  
  return {
    mccId: data.selectedCustomer,
    customerId: data.selectedSubAccount
  };
};

// Setup cross-component event listeners
export const setupAccountListener = (callback: (data: AccountData) => void): (() => void) => {
  const handleAccountChange = (event: CustomEvent) => {
    callback(event.detail || syncAccountData());
  };
  
  const handleCacheCleared = () => {
    callback(syncAccountData());
  };
  
  // Listen for account changes and cache clears
  if (typeof window !== 'undefined') {
    window.addEventListener('accountDataChanged', handleAccountChange as EventListener);
    window.addEventListener('accountCacheCleared', handleCacheCleared);
    window.addEventListener('storage', () => callback(syncAccountData()));
  }
  
  // Return cleanup function
  return () => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('accountDataChanged', handleAccountChange as EventListener);
      window.removeEventListener('accountCacheCleared', handleCacheCleared);
      window.removeEventListener('storage', () => callback(syncAccountData()));
    }
  };
};
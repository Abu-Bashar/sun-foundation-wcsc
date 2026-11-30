import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const SiteContentContext = createContext(null);

export function SiteContentProvider({ children }) {
  const [contentByKey, setContentByKey] = useState({});
  const [loaded, setLoaded] = useState(false);

  const reloadSiteContent = useCallback(async () => {
    try {
      const res = await api.get('/public/site-content');
      setContentByKey(res.data.byKey || {});
    } catch {
      // Keep graceful defaults if API unreachable during initial load
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    reloadSiteContent();
  }, [reloadSiteContent]);

  return (
    <SiteContentContext.Provider value={{ contentByKey, loaded, reloadSiteContent }}>
      {children}
    </SiteContentContext.Provider>
  );
}

export const useSiteContent = () => {
  const ctx = useContext(SiteContentContext);
  if (!ctx) throw new Error('useSiteContent must be used inside SiteContentProvider');
  return ctx;
};

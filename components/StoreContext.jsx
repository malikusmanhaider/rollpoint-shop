'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const StoreContext = createContext(null);

export const DEFAULT_THEME = {
  heroCardBg: '#ebe2d4',
  heroCardTransparent: false,
  paper: '#f2efe9',
  surface: '#fbfaf7',
  accent: '#2f47d0',
  ink: '#1c1b18',
  toneSand: '#ebe2d4',
  toneSage: '#dbe4d3',
  toneButter: '#f1e7c6',
  toneBlush: '#efded7',
  toneSky: '#dbe3ee',
};

export function applyThemeVars(cfg = DEFAULT_THEME) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement.style;
  const isDark = document.documentElement.dataset.theme === 'dark';

  if (isDark) {
    // Clear inline light-palette overrides so CSS dark mode tokens take effect cleanly
    ['--paper', '--surface', '--accent', '--ink', '--tone-sand', '--tone-sage', '--tone-butter', '--tone-blush', '--tone-sky', '--hero-card-bg', '--hero-card-shadow', '--hero-card-border'].forEach((prop) => {
      root.removeProperty(prop);
    });
    return;
  }

  root.setProperty('--paper', cfg.paper || DEFAULT_THEME.paper);
  root.setProperty('--surface', cfg.surface || DEFAULT_THEME.surface);
  root.setProperty('--accent', cfg.accent || DEFAULT_THEME.accent);
  root.setProperty('--ink', cfg.ink || DEFAULT_THEME.ink);
  root.setProperty('--tone-sand', cfg.toneSand || DEFAULT_THEME.toneSand);
  root.setProperty('--tone-sage', cfg.toneSage || DEFAULT_THEME.toneSage);
  root.setProperty('--tone-butter', cfg.toneButter || DEFAULT_THEME.toneButter);
  root.setProperty('--tone-blush', cfg.toneBlush || DEFAULT_THEME.toneBlush);
  root.setProperty('--tone-sky', cfg.toneSky || DEFAULT_THEME.toneSky);

  if (cfg.heroCardTransparent) {
    root.setProperty('--hero-card-bg', 'transparent');
    root.setProperty('--hero-card-shadow', 'none');
    root.setProperty('--hero-card-border', '1px dashed var(--line-2)');
  } else {
    root.setProperty('--hero-card-bg', cfg.heroCardBg || cfg.toneSand || DEFAULT_THEME.heroCardBg);
    root.setProperty('--hero-card-shadow', 'var(--sh-tile)');
    root.setProperty('--hero-card-border', 'none');
  }
}

export function StoreProvider({ children, initialSettings, initialCategories, initialProducts }) {
  const [settings, setSettings] = useState(initialSettings || {});
  const [categories, setCategories] = useState(initialCategories || []);
  const [products, setProducts] = useState(initialProducts || []);
  const [bag, setBag] = useState([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [flyItems, setFlyItems] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [darkMode, setDarkModeState] = useState(false);

  const setDarkMode = useCallback((next) => {
    const enabled = Boolean(next);
    setDarkModeState(enabled);
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = enabled ? 'dark' : 'light';
      try {
        localStorage.setItem('qarvan_theme', enabled ? 'dark' : 'light');
      } catch {}
      const dbTheme = settings?.themeColors || initialSettings?.themeColors || {};
      applyThemeVars({ ...DEFAULT_THEME, ...dbTheme });
    }
  }, [initialSettings, settings?.themeColors]);

  // Sync server-provided initial data on navigation/refresh
  useEffect(() => {
    if (initialSettings) setSettings(initialSettings);
    if (initialCategories) setCategories(initialCategories);
    if (initialProducts) setProducts(initialProducts);
  }, [initialSettings, initialCategories, initialProducts]);

  // Load persisted bag, dark mode & theme on mount
  useEffect(() => {
    try {
      const savedBag = JSON.parse(localStorage.getItem('rp_next_bag') || '[]');
      if (Array.isArray(savedBag)) setBag(savedBag);
    } catch {}

    try {
      const savedTheme = localStorage.getItem('qarvan_theme');
      const isDark = savedTheme === 'dark';
      document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
      setDarkModeState(isDark);
    } catch {}

    const dbTheme = settings?.themeColors || initialSettings?.themeColors || {};
    applyThemeVars({ ...DEFAULT_THEME, ...dbTheme });
  }, [initialSettings, settings?.themeColors]);

  const toast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const saveBag = useCallback((next) => {
    setBag(next);
    try {
      localStorage.setItem('rp_next_bag', JSON.stringify(next));
    } catch {}
  }, []);

  const addToBag = useCallback((product, qty = 1, variation = null, triggerEl = null) => {
    if (!product || product.stock <= 0) return;
    const varName = variation?.name || '';
    const price = variation?.price !== null && variation?.price !== undefined ? Number(variation.price) : Number(product.price);
    const image = variation?.image || (product.images && product.images[0]) || 'https://picsum.photos/400/400';
    const key = `${product.id}::${varName}`;

    setBag((prev) => {
      const existing = prev.find((i) => i.key === key);
      const next = existing
        ? prev.map((i) => (i.key === key ? { ...i, qty: Math.min(99, i.qty + Number(qty)) } : i))
        : [...prev, { key, id: product.id, slug: product.slug, name: product.name, varName, price, image, qty: Math.max(1, Number(qty)) }];
      try { localStorage.setItem('rp_next_bag', JSON.stringify(next)); } catch {}
      return next;
    });

    // Trigger Flying Product Animation
    if (triggerEl && typeof window !== 'undefined') {
      const cardImg = triggerEl.closest?.('.p-card')?.querySelector('.p-media img.main')
        || triggerEl.closest?.('.kv-hero-feature')?.querySelector('.kv-hero-feature-img')
        || triggerEl.closest?.('.kv-pdp-grid')?.querySelector('.kv-pdp-gallery-tile img');
      const rect = (cardImg || triggerEl).getBoundingClientRect();
      const flyId = Date.now() + Math.random();
      setFlyItems((prev) => [
        ...prev,
        { id: flyId, image, fromX: rect.left + rect.width / 2, fromY: rect.top + rect.height / 2 },
      ]);
      setTimeout(() => {
        setFlyItems((prev) => prev.filter((f) => f.id !== flyId));
      }, 1200);
    }

    toast(`Added ${product.name} to your bag`, 'success');
  }, [toast]);

  const updateBagQty = useCallback((key, delta) => {
    setBag((prev) => {
      const next = prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0);
      try { localStorage.setItem('rp_next_bag', JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const removeFromBag = useCallback((key) => {
    setBag((prev) => {
      const next = prev.filter((i) => i.key !== key);
      try { localStorage.setItem('rp_next_bag', JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const changeBagVariation = useCallback((oldKey, product, variation) => {
    if (!variation) return;
    setBag((prev) => {
      const targetItem = prev.find((i) => i.key === oldKey);
      if (!targetItem) return prev;
      const newVarName = variation.name || '';
      const newKey = `${targetItem.id}::${newVarName}`;
      const newPrice = variation.price !== null && variation.price !== undefined
        ? Number(variation.price)
        : Number(product?.price ?? targetItem.price);
      const newImage = variation.image || targetItem.image;

      let next;
      if (newKey !== oldKey && prev.some((i) => i.key === newKey)) {
        next = prev
          .filter((i) => i.key !== oldKey)
          .map((i) => (i.key === newKey ? { ...i, qty: Math.min(99, i.qty + targetItem.qty) } : i));
      } else {
        next = prev.map((i) => (i.key === oldKey
          ? { ...i, key: newKey, varName: newVarName, price: newPrice, image: newImage }
          : i));
      }
      try { localStorage.setItem('rp_next_bag', JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const clearBag = useCallback(() => {
    saveBag([]);
  }, [saveBag]);

  const refreshStoreData = useCallback(async () => {
    try {
      const [sRes, cRes, pRes] = await Promise.all([
        fetch('/api/settings', { cache: 'no-store' }).then((r) => r.json()),
        fetch('/api/products/categories', { cache: 'no-store' }).then((r) => r.json()),
        fetch('/api/products', { cache: 'no-store' }).then((r) => r.json()),
      ]);
      if (sRes?.settings) {
        setSettings(sRes.settings);
        if (sRes.settings.themeColors) applyThemeVars({ ...DEFAULT_THEME, ...sRes.settings.themeColors });
      }
      if (cRes?.categories) setCategories(cRes.categories);
      if (pRes?.products) setProducts(pRes.products);
    } catch {}
  }, []);

  const shippingRate = settings?.shippingRate !== undefined ? Number(settings.shippingRate) : 320;
  const bagCount = bag.reduce((s, i) => s + Number(i.qty || 1), 0);
  const bagSubtotal = bag.reduce((s, i) => s + Number(i.price) * Number(i.qty || 1), 0);

  return (
    <StoreContext.Provider
      value={{
        settings,
        setSettings,
        categories,
        setCategories,
        products,
        setProducts,
        bag,
        bagOpen,
        setBagOpen,
        bagCount,
        bagSubtotal,
        shippingRate,
        flyItems,
        toasts,
        toast,
        addToBag,
        updateBagQty,
        removeFromBag,
        changeBagVariation,
        clearBag,
        refreshStoreData,
        darkMode,
        setDarkMode,
      }}
    >
      {children}
      {toasts.length > 0 && (
        <div id="toast-root" style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {toasts.map((t) => (
            <div key={t.id} className={`toast ${t.type}`} style={{ background: 'var(--ink)', color: 'var(--surface)', padding: '11px 18px', borderRadius: 999, fontSize: 13, fontWeight: 600, boxShadow: '0 10px 28px rgba(0,0,0,0.2)' }}>
              {t.message}
            </div>
          ))}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}


import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { load, save } from './storage';

const Ctx = createContext(null);

function usePersisted(key, initial) {
  const [v, setV] = useState(() => load(key, initial));
  const set = useCallback(
    (fn) =>
      setV((prev) => {
        const next = typeof fn === 'function' ? fn(prev) : fn;
        save(key, next);
        return next;
      }),
    [key],
  );
  return [v, set];
}

export function StoreProvider({ children }) {
  const [cart, setCart] = usePersisted('vch2.cart', []);
  const [saved, setSaved] = usePersisted('vch2.saved', []);
  const [recent, setRecent] = usePersisted('vch2.recent', []);
  const [locks, setLocks] = usePersisted('vch2.locks', {});
  const [toast, setToast] = useState(null);
  const [quick, setQuick] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const timer = useRef();

  const notify = useCallback((msg, action) => {
    clearTimeout(timer.current);
    setToast({ msg, action, id: Date.now() });
    timer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const value = useMemo(
    () => ({
      cart,
      saved,
      recent,
      locks,
      toast,
      quick,
      searchOpen,
      notify,
      setQuick,
      setSearchOpen,
      count: cart.reduce((s, x) => s + x.qty, 0),
      add: (id, { kind = 'piece', size = '', qty = 1 } = {}) => {
        const key = `${kind}|${id}|${size}`;
        setCart((c) => {
          const f = c.find((x) => x.key === key);
          return f ? c.map((x) => (x.key === key ? { ...x, qty: x.qty + qty } : x)) : [...c, { key, id, kind, size, qty }];
        });
        notify('Added to your bag', { to: '/bag', label: 'View bag' });
      },
      addMany: (ids) => {
        setCart((c) => {
          let next = [...c];
          for (const id of ids) {
            const key = `piece|${id}|`;
            const f = next.find((x) => x.key === key);
            next = f ? next.map((x) => (x.key === key ? { ...x, qty: x.qty + 1 } : x)) : [...next, { key, id, kind: 'piece', size: '', qty: 1 }];
          }
          return next;
        });
        notify(`${ids.length} pieces added to your bag`, { to: '/bag', label: 'View bag' });
      },
      setQty: (key, qty) => setCart((c) => (qty <= 0 ? c.filter((x) => x.key !== key) : c.map((x) => (x.key === key ? { ...x, qty } : x)))),
      clear: () => setCart([]),
      toggleSave: (id) =>
        setSaved((s) => {
          const has = s.includes(id);
          notify(has ? 'Removed from saved' : 'Saved for later', has ? null : { to: '/saved', label: 'View saved' });
          return has ? s.filter((x) => x !== id) : [id, ...s];
        }),
      viewed: (id) => setRecent((r) => [id, ...r.filter((x) => x !== id)].slice(0, 8)),
      lock: (id, rate, minutes) => setLocks((l) => ({ ...l, [id]: { rate, until: Date.now() + minutes * 60_000 } })),
      unlock: (id) =>
        setLocks((l) => {
          const n = { ...l };
          delete n[id];
          return n;
        }),
    }),
    [cart, saved, recent, locks, toast, quick, searchOpen, notify, setCart, setSaved, setRecent, setLocks],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);

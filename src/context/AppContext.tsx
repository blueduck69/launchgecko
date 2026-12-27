import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { products as demoProducts, type Category, type Product } from '../data/products';
import { notifications as seedNotifications, type NotificationItem } from '../data/site';
import { readStorage, writeStorage } from '../lib/storage';
import { api, coloursForName, productFromApi, type ApiProduct } from '../lib/api';
import { useAuth } from './AuthContext';

const STORAGE_KEY = 'lg-prototype-state-v1';
const THEME_KEY = 'lg-theme';

export interface UserComment {
  id: string;
  authorName: string;
  authorId: string;
  body: string;
  createdAt: string;
  isYou: boolean;
  authorBg?: string;
  authorFg?: string;
}

export interface NewProductInput {
  name: string;
  tagline: string;
  description: string;
  category: Category;
  glyph: string;
  tone: number;
}

interface PersistedState {
  votes: Record<string, boolean>;
  bookmarks: string[];
  addedComments: Record<string, UserComment[]>;
  readNotifications: string[];
}

interface ToastState {
  id: number;
  message: string;
}

interface AppContextValue {
  allProducts: Product[];
  hasVoted: (id: string) => boolean;
  isBookmarked: (id: string) => boolean;
  toggleVote: (product: Product) => void;
  toggleBookmark: (product: Product) => void;
  getVoteCount: (product: Product) => number;
  getCommentCount: (product: Product) => number;
  getYourComments: (productId: string) => UserComment[];
  addComment: (productId: string, body: string) => void;
  addProduct: (input: NewProductInput) => Promise<Product>;
  bookmarkCount: number;
  notifications: NotificationItem[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  toast: ToastState | null;
  showToast: (message: string) => void;
  resetDemoData: () => void;
}

const defaultState: PersistedState = {
  votes: {},
  bookmarks: [],
  addedComments: {},
  readNotifications: [],
};

const AppContext = createContext<AppContextValue | null>(null);


export function AppProvider({ children }: { children: ReactNode }) {
  const { user, pendingAction, clearPendingAction } = useAuth();
  const [state, setState] = useState<PersistedState>(() => {
    const stored = readStorage<Partial<PersistedState>>(STORAGE_KEY, {});
    return {
      votes: stored.votes && typeof stored.votes === 'object' ? stored.votes : {},
      bookmarks: Array.isArray(stored.bookmarks) ? stored.bookmarks : [],
      addedComments: stored.addedComments && typeof stored.addedComments === 'object' ? stored.addedComments : {},
      readNotifications: Array.isArray(stored.readNotifications) ? stored.readNotifications : [],
    };
  });

  const [serverProducts, setServerProducts] = useState<ApiProduct[]>([]);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return window.localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    writeStorage(STORAGE_KEY, state);
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage failures. The theme still applies for this session.
    }
  }, [theme]);

  useEffect(() => {
    return () => {
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    api
      .products()
      .then((result) => {
        if (!cancelled) setServerProducts(result.products);
      })
      .catch(() => {
        // The catalog still works with its demo products when the API is not mounted.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const showToast = useCallback((message: string) => {
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message });
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  const allProducts = useMemo(
    () => [...serverProducts.map((product) => productFromApi(product, user?.id ?? null)), ...demoProducts],
    [serverProducts, user?.id],
  );

  const productIdSet = useMemo(() => new Set(allProducts.map((product) => product.id)), [allProducts]);

  const hasVoted = useCallback((id: string) => Boolean(state.votes[id]), [state.votes]);

  const isBookmarked = useCallback((id: string) => state.bookmarks.includes(id), [state.bookmarks]);

  const getVoteCount = useCallback(
    (product: Product) => product.votes + (state.votes[product.id] ? 1 : 0),
    [state.votes],
  );

  const getCommentCount = useCallback(
    (product: Product) => product.comments + (state.addedComments[product.id]?.length ?? 0),
    [state.addedComments],
  );

  const getYourComments = useCallback(
    (productId: string) => state.addedComments[productId] ?? [],
    [state.addedComments],
  );

  const toggleVote = useCallback((product: Product) => {
    setState((previous) => {
      const nextVotes = { ...previous.votes };
      if (nextVotes[product.id]) {
        delete nextVotes[product.id];
      } else {
        nextVotes[product.id] = true;
      }
      return { ...previous, votes: nextVotes };
    });
  }, []);

  const toggleBookmark = useCallback(
    (product: Product) => {
      const wasSaved = state.bookmarks.includes(product.id);
      setState((previous) => ({
        ...previous,
        bookmarks: previous.bookmarks.includes(product.id)
          ? previous.bookmarks.filter((id) => id !== product.id)
          : [...previous.bookmarks, product.id],
      }));
      showToast(wasSaved ? `Removed ${product.name} from bookmarks` : `Saved ${product.name} to bookmarks`);
    },
    [state.bookmarks, showToast],
  );

  const addComment = useCallback(
    (productId: string, body: string) => {
      const trimmed = body.trim();
      if (!trimmed) return;
      const authorName = user?.displayName?.trim() || (user?.username ? `@${user.username}` : 'Founder');
      const colours = coloursForName(user?.username || user?.id || authorName);
      const comment: UserComment = {
        id: `uc_${Date.now()}`,
        authorName,
        authorId: user ? `db:${user.id}` : 'guest',
        body: trimmed,
        createdAt: new Date().toISOString(),
        isYou: true,
        authorBg: colours.avatarBg,
        authorFg: colours.avatarFg,
      };
      setState((previous) => ({
        ...previous,
        addedComments: {
          ...previous.addedComments,
          [productId]: [...(previous.addedComments[productId] ?? []), comment],
        },
      }));
      showToast('Comment posted');
    },
    [showToast, user],
  );

  const addProduct = useCallback(
    async (input: NewProductInput): Promise<Product> => {
      const { product } = await api.createProduct(input);
      setServerProducts((previous) => [product, ...previous.filter((item) => item.id !== product.id)]);
      return productFromApi(product, user?.id ?? null);
    },
    [user?.id],
  );

  // Replay a vote or bookmark the visitor tried before signing in.
  useEffect(() => {
    if (!user || !pendingAction) return;
    if (pendingAction.type === 'vote') {
      const product = allProducts.find((item) => item.id === pendingAction.productId);
      if (!product) return;
      setState((previous) =>
        previous.votes[product.id]
          ? previous
          : { ...previous, votes: { ...previous.votes, [product.id]: true } },
      );
      showToast(`Upvoted ${product.name}`);
      clearPendingAction();
    } else if (pendingAction.type === 'bookmark') {
      const product = allProducts.find((item) => item.id === pendingAction.productId);
      if (!product) return;
      setState((previous) =>
        previous.bookmarks.includes(product.id)
          ? previous
          : { ...previous, bookmarks: [...previous.bookmarks, product.id] },
      );
      showToast(`Saved ${product.name} to bookmarks`);
      clearPendingAction();
    }
  }, [user, pendingAction, allProducts, clearPendingAction, showToast]);

  const notifications = useMemo<NotificationItem[]>(
    () =>
      seedNotifications.map((item) =>
        state.readNotifications.includes(item.id) ? { ...item, read: true } : item,
      ),
    [state.readNotifications],
  );

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications],
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((previous) =>
      previous.readNotifications.includes(id)
        ? previous
        : { ...previous, readNotifications: [...previous.readNotifications, id] },
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((previous) => {
      const allIds = seedNotifications.map((item) => item.id);
      const merged = new Set([...previous.readNotifications, ...allIds]);
      return { ...previous, readNotifications: [...merged] };
    });
    showToast('All notifications marked as read');
  }, [showToast]);

  const toggleTheme = useCallback(() => {
    setTheme((previous) => (previous === 'light' ? 'dark' : 'light'));
  }, []);

  const resetDemoData = useCallback(() => {
    setState(defaultState);
    try {
      [
        STORAGE_KEY,
        'lg-community-posts-v1',
        'lg-community-likes-v1',
        'lg-submit-draft-v1',
        'lg-pending-action-v1',
      ].forEach((key) => window.localStorage.removeItem(key));
    } catch {
      // Ignore storage failures.
    }
    window.location.assign('/');
  }, []);

  const bookmarkCount = state.bookmarks.filter((id) => productIdSet.has(id)).length;

  const value = useMemo<AppContextValue>(
    () => ({
      allProducts,
      hasVoted,
      isBookmarked,
      toggleVote,
      toggleBookmark,
      getVoteCount,
      getCommentCount,
      getYourComments,
      addComment,
      addProduct,
      bookmarkCount,
      notifications,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
      theme,
      toggleTheme,
      toast,
      showToast,
      resetDemoData,
    }),
    [
      allProducts,
      hasVoted,
      isBookmarked,
      toggleVote,
      toggleBookmark,
      getVoteCount,
      getCommentCount,
      getYourComments,
      addComment,
      addProduct,
      bookmarkCount,
      notifications,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
      theme,
      toggleTheme,
      toast,
      showToast,
      resetDemoData,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}

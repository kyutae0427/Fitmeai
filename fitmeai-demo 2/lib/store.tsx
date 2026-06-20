"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  ClosetItem,
  ContextInput,
  OutfitRecommendation,
  PartnerProduct,
  UserProfile,
} from "./types";
import { SAMPLE_CLOSET } from "./mockData";
import { filterClosetByProfile } from "./recommendation";

const STORAGE_KEY = "fitmeai:v1";

interface FitmeStoreState {
  profile: UserProfile | null;
  selectedItemIds: string[];
  myClosetItems: ClosetItem[];
  /** 사용자가 "모두 비우기" 또는 개별 삭제로 옷장을 비운 상태인지 */
  closetManuallyCleared: boolean;
  context: ContextInput | null;
  recommendations: OutfitRecommendation[];
}

interface FitmeStoreMeta {
  /** localStorage 복구가 끝났는지. false인 동안에는 profile=null이 “미설정”인지 “아직 로드 전”인지 알 수 없다. */
  hydrated: boolean;
}

interface FitmeStoreActions {
  setProfile: (p: UserProfile) => void;
  setSelectedItemIds: (ids: string[]) => void; // legacy (unused)
  toggleItem: (id: string) => void; // legacy (unused)
  addItemsToMyCloset: (items: ClosetItem[]) => void;
  addPurchasedProductToMyCloset: (product: PartnerProduct) => void;
  removeItemFromMyCloset: (id: string) => void;
  clearMyCloset: () => void;
  setContext: (c: ContextInput) => void;
  setRecommendations: (r: OutfitRecommendation[]) => void;
  reset: () => void;
}

type FitmeStore = FitmeStoreState & FitmeStoreActions & FitmeStoreMeta;

const initialState: FitmeStoreState = {
  profile: null,
  selectedItemIds: [],
  myClosetItems: [],
  closetManuallyCleared: false,
  context: null,
  recommendations: [],
};

const StoreContext = createContext<FitmeStore | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<FitmeStoreState>(initialState);
  const [hydrated, setHydrated] = useState(false);

  // localStorage 복구
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<FitmeStoreState>;
        // v1 호환: 과거 myClosetItemIds 배열이 있으면 SAMPLE_CLOSET에서 복구
        const legacyIds = (parsed as { myClosetItemIds?: string[] }).myClosetItemIds;
        const legacyItems =
          Array.isArray(legacyIds) && legacyIds.length > 0
            ? legacyIds
                .map((id) => SAMPLE_CLOSET.find((it) => it.id === id))
                .filter((it): it is ClosetItem => Boolean(it))
            : [];

        setState((prev) => ({
          ...prev,
          ...parsed,
          myClosetItems:
            parsed.myClosetItems && parsed.myClosetItems.length > 0
              ? parsed.myClosetItems
              : legacyItems,
          closetManuallyCleared: parsed.closetManuallyCleared ?? false,
        }));
      }
    } catch {
      // ignore
    } finally {
      setHydrated(true);
    }
  }, []);

  // 프로필이 있는데 옷장이 비어 있으면 기본 옷장으로 채워준다.
  useEffect(() => {
    if (!hydrated) return;
    if (!state.profile) return;
    if (state.myClosetItems.length > 0) return;
    if (state.closetManuallyCleared) return;

    const seeded = filterClosetByProfile(SAMPLE_CLOSET, state.profile).map((it) => ({
      ...it,
      source: "seed" as const,
    }));
    setState((s) => ({
      ...s,
      myClosetItems: seeded,
      closetManuallyCleared: false,
    }));
  }, [hydrated, state.profile, state.myClosetItems.length, state.closetManuallyCleared]);

  // localStorage 저장
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state, hydrated]);

  const setProfile = useCallback(
    (profile: UserProfile) =>
      setState((s) => {
        if (s.myClosetItems.length > 0) return { ...s, profile };
        if (s.closetManuallyCleared) return { ...s, profile };
        const seeded = filterClosetByProfile(SAMPLE_CLOSET, profile).map((it) => ({
          ...it,
          source: "seed" as const,
        }));
        return {
          ...s,
          profile,
          myClosetItems: seeded,
          closetManuallyCleared: false,
        };
      }),
    [],
  );

  const setSelectedItemIds = useCallback(
    (ids: string[]) => setState((s) => ({ ...s, selectedItemIds: ids })),
    [],
  );

  const toggleItem = useCallback(
    (id: string) =>
      setState((s) => {
        const exists = s.selectedItemIds.includes(id);
        return {
          ...s,
          selectedItemIds: exists
            ? s.selectedItemIds.filter((x) => x !== id)
            : [...s.selectedItemIds, id],
        };
      }),
    [],
  );

  const addItemsToMyCloset = useCallback(
    (items: ClosetItem[]) =>
      setState((s) => {
        const byId = new Map(s.myClosetItems.map((item) => [item.id, item]));
        const now = Date.now();

        for (const item of items) {
          const prev = byId.get(item.id);
          if (prev) {
            byId.set(item.id, {
              ...prev,
              ...item,
              addedAt: prev.addedAt ?? item.addedAt,
            });
            continue;
          }
          byId.set(item.id, {
            ...item,
            addedAt: item.addedAt ?? now,
          });
        }

        const merged = Array.from(byId.values());
        return {
          ...s,
          myClosetItems: merged,
          closetManuallyCleared: merged.length > 0 ? false : s.closetManuallyCleared,
        };
      }),
    [],
  );

  const addPurchasedProductToMyCloset = useCallback(
    (product: PartnerProduct) =>
      setState((s) => {
        const id = `owned-${product.id}`;
        if (s.myClosetItems.some((it) => it.id === id)) return s;

        const purchasedItem: ClosetItem = {
          id,
          name: product.name,
          brand: product.brand,
          emoji: product.emoji,
          imageUrl: product.imageUrl,
          category: product.category,
          color: product.color,
          colorPalette: product.colorPalette,
          styles: product.styles,
          warmthLevel: product.warmthLevel,
          occasions: product.occasions,
          targetGenders: product.targetGenders,
          targetAges: product.targetAges,
          source: "purchase",
          sourceProductId: product.id,
          addedAt: Date.now(),
        };
        return {
          ...s,
          myClosetItems: [...s.myClosetItems, purchasedItem],
          closetManuallyCleared: false,
        };
      }),
    [],
  );

  const removeItemFromMyCloset = useCallback(
    (id: string) =>
      setState((s) => {
        const nextItems = s.myClosetItems.filter((x) => x.id !== id);
        return {
          ...s,
          myClosetItems: nextItems,
          closetManuallyCleared: nextItems.length === 0 ? true : s.closetManuallyCleared,
        };
      }),
    [],
  );

  const clearMyCloset = useCallback(
    () => setState((s) => ({ ...s, myClosetItems: [], closetManuallyCleared: true })),
    [],
  );

  const setContext = useCallback(
    (context: ContextInput) => setState((s) => ({ ...s, context })),
    [],
  );

  const setRecommendations = useCallback(
    (recommendations: OutfitRecommendation[]) =>
      setState((s) => ({ ...s, recommendations })),
    [],
  );

  const reset = useCallback(() => setState(initialState), []);

  const value = useMemo<FitmeStore>(
    () => ({
      ...state,
      hydrated,
      setProfile,
      setSelectedItemIds,
      toggleItem,
      addItemsToMyCloset,
      addPurchasedProductToMyCloset,
      removeItemFromMyCloset,
      clearMyCloset,
      setContext,
      setRecommendations,
      reset,
    }),
    [
      state,
      hydrated,
      setProfile,
      setSelectedItemIds,
      toggleItem,
      addItemsToMyCloset,
      addPurchasedProductToMyCloset,
      removeItemFromMyCloset,
      clearMyCloset,
      setContext,
      setRecommendations,
      reset,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): FitmeStore {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within <StoreProvider>");
  }
  return ctx;
}

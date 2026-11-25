import { useEffect, useRef, useState } from "react";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { loadUserState, saveUserState, type USER_STATE_KEYS } from "./user-state";

type Key = (typeof USER_STATE_KEYS)[number];

type Codec<T> = {
  encode: (v: T) => unknown;
  decode: (raw: unknown) => T | undefined;
  empty: () => T;
};

function useSlot<T>(
  key: Key,
  userId: string | null,
  value: T,
  codec: Codec<T>,
  apply: (v: T) => void,
) {
  const [loaded, setLoaded] = useState(false);
  const latest = useRef({ codec, apply });
  const prevUser = useRef<string | null>(null);

  useEffect(() => {
    latest.current = { codec, apply };
  });

  // Load when a user is known. Clear memory when they sign out so the next
  // person on this browser never sees (or re-saves) the previous user's data.
  useEffect(() => {
    if (!userId) {
      if (prevUser.current) latest.current.apply(latest.current.codec.empty());
      prevUser.current = null;
      setLoaded(false);
      return;
    }
    prevUser.current = userId;
    let cancelled = false;
    loadUserState({ data: { key } })
      .then(({ json }) => {
        if (cancelled) return;
        if (json !== null) {
          const decoded = latest.current.codec.decode(JSON.parse(json));
          if (decoded !== undefined) latest.current.apply(decoded);
        }
        setLoaded(true);
      })
      .catch(() => {
        // Load failed: stay "not loaded" so we never overwrite saved data with empty state.
      });
    return () => {
      cancelled = true;
    };
  }, [userId, key]);

  // Save (debounced) whenever the value changes, once the load has finished.
  useEffect(() => {
    if (!loaded || !userId) return;
    const timer = setTimeout(() => {
      const json = JSON.stringify(latest.current.codec.encode(value));
      saveUserState({ data: { key, json } }).catch(() => {
        // Save failed; the next change will try again.
      });
    }, 800);
    return () => clearTimeout(timer);
  }, [loaded, userId, key, value]);
}

const objectCodec = <T,>(): Codec<T | null> => ({
  encode: (v) => v,
  decode: (raw) => (raw === null || typeof raw === "object" ? (raw as T | null) : undefined),
  empty: () => null,
});

const arrayCodec = <T,>(): Codec<T[]> => ({
  encode: (v) => v,
  decode: (raw) => (Array.isArray(raw) ? (raw as T[]) : undefined),
  empty: () => [],
});

const setCodec: Codec<Set<string>> = {
  encode: (v) => Array.from(v),
  decode: (raw) => (Array.isArray(raw) ? new Set(raw.map(String)) : undefined),
  empty: () => new Set<string>(),
};

export function useSavedProgress<B, P, L>(s: {
  bscResult: B | null;
  setBscResult: (v: B | null) => void;
  businessProfile: P | null;
  setBusinessProfile: (v: P | null) => void;
  listings: L[];
  setListings: (v: L[]) => void;
  adoptedTools: Set<string>;
  setAdoptedTools: (v: Set<string>) => void;
  completedCourses: Set<string>;
  setCompletedCourses: (v: Set<string>) => void;
}) {
  const { user } = useCurrentUserState();
  const userId = user?.id ?? null;
  useSlot("bscResult", userId, s.bscResult, objectCodec<B>(), s.setBscResult);
  useSlot("businessProfile", userId, s.businessProfile, objectCodec<P>(), s.setBusinessProfile);
  useSlot("listings", userId, s.listings, arrayCodec<L>(), s.setListings);
  useSlot("adoptedTools", userId, s.adoptedTools, setCodec, s.setAdoptedTools);
  useSlot("completedCourses", userId, s.completedCourses, setCodec, s.setCompletedCourses);
}

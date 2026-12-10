import { useCallback, useEffect, useRef, useState, type SetStateAction } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export function usePersistedState<T>(key: string, initialValue: T) {
  const [value, setValueState] = useState<T>(initialValue);
  const [isLoaded, setIsLoaded] = useState(false);
  const userUpdatedRef = useRef(false);

  useEffect(() => {
    let isActive = true;
    userUpdatedRef.current = false;

    AsyncStorage.getItem(key)
      .then((json) => {
        if (json !== null && isActive && !userUpdatedRef.current) {
          setValueState(JSON.parse(json));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isActive) setIsLoaded(true);
      });

    return () => {
      isActive = false;
    };
  }, [key]);

  const setValue = useCallback(
    (action: SetStateAction<T>) => {
      userUpdatedRef.current = true;
      setValueState((prev) => {
        const next =
          typeof action === "function"
            ? (action as (prevState: T) => T)(prev)
            : action;
        AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => {});
        return next;
      });
    },
    [key],
  );

  return [value, setValue, isLoaded] as const;
}

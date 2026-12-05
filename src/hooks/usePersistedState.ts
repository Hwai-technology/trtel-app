import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export function usePersistedState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let isActive = true;

    AsyncStorage.getItem(key)
      .then((json) => {
        if (json !== null && isActive) {
          setValue(JSON.parse(json));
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

  useEffect(() => {
    if (!isLoaded) return;

    AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
  }, [key, value, isLoaded]);

  return [value, setValue, isLoaded] as const;
}

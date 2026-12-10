import { createContext, useContext, type ReactNode } from "react";

import { STORAGE_KEYS } from "@/constants/storageKeys";
import type { CustomDhikr } from "@/interfaces/azkar/azkar.interface";

import { usePersistedState } from "../hooks/usePersistedState";

export type { CustomDhikr };

type CustomAzkarValue = {
  customAzkar: CustomDhikr[];
  addCustom: (text: string, repeat: number) => void;
  updateCustom: (id: string, text: string, repeat: number) => void;
  removeCustom: (id: string) => void;
};

const CustomAzkarContext = createContext<CustomAzkarValue | null>(null);

export function CustomAzkarProvider({ children }: { children: ReactNode }) {
  const [customAzkar, setCustomAzkar] = usePersistedState<CustomDhikr[]>(
    STORAGE_KEYS.azkar.customAzkar,
    [],
  );

  // الجديد بيتحط بأول القائمة
  const addCustom = (text: string, repeat: number) => {
    const now = Date.now();

    setCustomAzkar((current) => [
      {
        id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
        text: text.trim(),
        repeat: Math.max(1, repeat),
        createdAt: now,
      },
      ...current,
    ]);
  };

  const updateCustom = (id: string, text: string, repeat: number) => {
    setCustomAzkar((current) =>
      current.map((d) =>
        d.id === id ? { ...d, text: text.trim(), repeat: Math.max(1, repeat) } : d,
      ),
    );
  };

  const removeCustom = (id: string) => {
    setCustomAzkar((current) => current.filter((d) => d.id !== id));
  };

  return (
    <CustomAzkarContext.Provider
      value={{ customAzkar, addCustom, updateCustom, removeCustom }}
    >
      {children}
    </CustomAzkarContext.Provider>
  );
}

export function useCustomAzkar() {
  const context = useContext(CustomAzkarContext);
  if (!context) {
    throw new Error("useCustomAzkar لازم تنستخدم داخل CustomAzkarProvider");
  }
  return context;
}
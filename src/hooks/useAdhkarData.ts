import { useCallback, useEffect, useState } from "react";

import { AZKAR_CATEGORIES } from "@/constants/azkar";
import { useTranslation } from "@/context/SettingsContext";
import type { AzkarCategory } from "@/interfaces/azkar/azkar.interface";
import { fetchAdhkarCategories } from "@/services/azkarApi";

export function useAdhkarData() {
  const { locale } = useTranslation();
  const [categories, setCategories] = useState<AzkarCategory[]>(AZKAR_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [fromFallback, setFromFallback] = useState(false);

  const load = useCallback(
    async (forceRefresh = false) => {
      setLoading(true);
      const res = await fetchAdhkarCategories(forceRefresh, locale);
      setCategories(res.categories);
      setFromFallback(res.fromFallback);
      setLoading(false);
    },
    [locale],
  );

  useEffect(() => {
    void load(false);
  }, [load]);

  const getCategoryById = useCallback(
    (id?: string) => {
      if (!id) return undefined;
      return (
        categories.find((c) => c.id === id) ??
        AZKAR_CATEGORIES.find((c) => c.id === id)
      );
    },
    [categories],
  );

  return {
    categories,
    loading,
    fromFallback,
    refresh: () => void load(true),
    getCategoryById,
  };
}

"use client";

import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import type { Barbershop } from "@/types/database";

export function slugifyShopName(input: string): string {
  const cyrillicMap: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "zh",
    з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o",
    п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "x", ц: "ts",
    ч: "ch", ш: "sh", щ: "shch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu",
    я: "ya", ў: "o", қ: "q", ғ: "g", ҳ: "h",
  };

  return input
    .toLowerCase()
    .trim()
    .split("")
    .map((ch) => cyrillicMap[ch] ?? ch)
    .join("")
    .replace(/['`’ʻʼ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

export function useOwnerShop() {
  const [user, setUser] = useState<User | null>(null);
  const [shop, setShop] = useState<Barbershop | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const {
        data: { user: authUser },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) {
        setUser(null);
        setShop(null);
        setLoading(false);
        return;
      }

      setUser(authUser);

      if (!authUser) {
        setShop(null);
        setLoading(false);
        return;
      }

      const { data: shopData, error: shopError } = await supabase
        .from("barbershops")
        .select("*")
        .eq("owner_id", authUser.id)
        .maybeSingle();

      if (shopError) {
        setError(shopError.message);
      } else {
        setShop((shopData as Barbershop | null) ?? null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load barbershop");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return {
    user,
    shop,
    setShop,
    loading,
    error,
    reload: load,
  };
}

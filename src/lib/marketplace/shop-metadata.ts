import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import type { Barbershop } from "@/types/database";

export async function generateShopMetadata(slug: string): Promise<Metadata> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("barbershops")
      .select(
        "name, city, district, address, description_uz, description_ru, cover_image_url, gallery_urls"
      )
      .eq("slug", slug)
      .maybeSingle();

    const shop = data as Partial<Barbershop> | null;
    if (!shop?.name) {
      return {
        title: "BRONIM",
        description: "Online barbershop booking across Uzbekistan.",
      };
    }

    const locationParts = [shop.city, shop.district].filter(Boolean).join(", ");
    const title = locationParts
      ? `${shop.name} — ${locationParts} | BRONIM`
      : `${shop.name} | BRONIM`;

    const description =
      shop.description_uz?.trim() ||
      shop.description_ru?.trim() ||
      `Book your appointment online at ${shop.name}${locationParts ? ` (${locationParts})` : ""} on BRONIM.`;

    const coverImage =
      shop.cover_image_url ||
      (Array.isArray(shop.gallery_urls) ? shop.gallery_urls[0] : null) ||
      null;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        siteName: "BRONIM",
        type: "website",
        ...(coverImage
          ? {
              images: [
                {
                  url: coverImage,
                  alt: shop.name,
                },
              ],
            }
          : {}),
      },
      twitter: {
        card: coverImage ? "summary_large_image" : "summary",
        title,
        description,
        ...(coverImage ? { images: [coverImage] } : {}),
      },
    };
  } catch {
    return {
      title: "BRONIM",
      description: "Online barbershop booking across Uzbekistan.",
    };
  }
}

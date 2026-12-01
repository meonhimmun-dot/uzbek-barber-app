import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { generateShopMetadata } from "@/lib/marketplace/shop-metadata";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return generateShopMetadata(slug);
}

export default async function ShortBookingRedirectPage({ params }: PageProps) {
  const { slug } = await params;
  redirect(`/shops/${encodeURIComponent(slug)}?book=1`);
}

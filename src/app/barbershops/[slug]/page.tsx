import type { Metadata } from "next";
import { generateShopMetadata } from "@/lib/marketplace/shop-metadata";
import { ShopProfileClient } from "@/components/marketplace/shop-profile-client";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return generateShopMetadata(slug);
}

export default async function BarbershopProfilePage({ params }: PageProps) {
  const { slug } = await params;
  return <ShopProfileClient slug={slug} />;
}

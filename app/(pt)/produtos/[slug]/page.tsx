import type { Metadata } from "next";
import { notFound } from "next/navigation";

import ProductDetailPage from "@/components/products/ProductDetailPage";
import { getProductBySlug, products } from "@/data/products";

type ProductPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return products.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({params}: ProductPageProps): Promise<Metadata> {
  const {slug}=await params; const product=getProductBySlug(slug);
  if(!product) return {};
  const path="/produtos/"+slug;
  return {title:product.name, description:product.description, alternates:{canonical:path,languages:{"pt-BR":path,es:"/es"+path,"x-default":path}}};
}
export default async function ProductPage({
  params,
}: ProductPageProps) {
  const { slug } = await params;

  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return <ProductDetailPage product={product} />;
}
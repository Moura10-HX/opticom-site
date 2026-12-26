import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetailPage from "@/components/products/ProductDetailPage";
import { getProductBySlug, products } from "@/data/products";
import { spanish } from "@/lib/spanish";
type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return products.map(product=>({slug:product.slug}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params;const product=getProductBySlug(slug);if(!product)return {};
 const path="/produtos/"+slug;
 return {title:product.name,description:spanish[product.description]||product.description,alternates:{canonical:"/es"+path,languages:{"pt-BR":path,es:"/es"+path,"x-default":path}}};
}
export default async function Page({params}:Props){const {slug}=await params; const product=getProductBySlug(slug);if(!product)notFound();return <ProductDetailPage product={product}/>;}

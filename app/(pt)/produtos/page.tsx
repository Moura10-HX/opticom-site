import type { Metadata } from "next";
import ProductsPage from "@/components/products/ProductsPage";
export const metadata: Metadata = { title:"Produtos e soluções ópticas", description:"Conheça as lentes HayaMax e as soluções ópticas da Opticom.", alternates:{canonical:"/produtos",languages:{"pt-BR":"/produtos",es:"/es/produtos","x-default":"/produtos"}} };
export default function ProdutosPage(){return <ProductsPage/>;}

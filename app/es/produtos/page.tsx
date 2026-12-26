import type { Metadata } from "next";
import ProductsPage from "@/components/products/ProductsPage";
export const metadata:Metadata={title:"Productos y soluciones ópticas",description:"Conozca las lentes HayaMax y las soluciones ópticas de Opticom.",alternates:{canonical:"/es/produtos",languages:{"pt-BR":"/produtos",es:"/es/produtos","x-default":"/produtos"}}};
export default function Products(){return <ProductsPage/>;}

import type { Metadata } from "next";
import { DualFaceDetail } from "@/components/products/DualFace/DualFace";

export const metadata: Metadata = {
  title: "HayaMax DualFace | Lançamento janeiro de 2027",
  description: "Tecnologia DualFace: lentes progressivas freeform com dupla superfície, campos intermediário e de perto ampliados e cálculo óptico ponto a ponto.",
  alternates: { canonical: "/produtos/hayamax-dualface", languages:{"pt-BR":"/produtos/hayamax-dualface", es:"/es/produtos/hayamax-dualface", "x-default":"/produtos/hayamax-dualface"} },
};

export default function Page() {
  return <DualFaceDetail />;
}

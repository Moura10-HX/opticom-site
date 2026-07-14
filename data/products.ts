export type ProductCategory =
  | "Progressivas"
  | "Soluções Visuais";

export type Product = {
  slug: string;
  name: string;
  shortName: string;
  category: ProductCategory;
  image: string;
  description: string;
  introduction: string;
  highlights: string[];
  featured?: boolean;
  launch?: boolean;
};

export const products: Product[] = [
  {
    slug: "hayamax-light",
    name: "HayaMax Light",
    shortName: "Light",
    category: "Progressivas",
    image: "/products/hayamax/hayamax-light.webp",
    description:
      "Conforto visual e adaptação para uma experiência progressiva natural.",
    introduction:
      "A HayaMax Light é uma lente progressiva desenvolvida para oferecer uma experiência visual confortável e equilibrada, unindo tecnologia e praticidade para diferentes necessidades visuais.",
    highlights: [
      "Experiência visual confortável",
      "Transição progressiva natural",
      "Tecnologia HayaMax",
    ],
  },

  {
    slug: "hayamax-hd",
    name: "HayaMax HD",
    shortName: "HD",
    category: "Progressivas",
    image: "/products/hayamax/hayamax-hd.webp",
    description:
      "Definição e equilíbrio visual em uma lente progressiva de alta precisão.",
    introduction:
      "A HayaMax HD foi desenvolvida para proporcionar uma experiência visual precisa e equilibrada, combinando tecnologia de design progressivo com conforto para o uso diário.",
    highlights: [
      "Alta definição visual",
      "Equilíbrio entre os campos de visão",
      "Conforto para o uso diário",
    ],
  },

  {
    slug: "hayamax-hd-plus",
    name: "HayaMax HD Plus",
    shortName: "HD Plus",
    category: "Progressivas",
    image: "/products/hayamax/hayamax-hd-plus.webp",
    description:
      "Uma evolução em precisão, conforto e desempenho visual.",
    introduction:
      "A HayaMax HD Plus amplia a experiência da tecnologia HD, oferecendo uma solução progressiva desenvolvida para usuários que buscam maior desempenho e conforto visual.",
    highlights: [
      "Tecnologia progressiva avançada",
      "Maior conforto visual",
      "Experiência visual aprimorada",
    ],
  },

  {
    slug: "hayamax-identity",
    name: "HayaMax Identity",
    shortName: "Identity",
    category: "Progressivas",
    image: "/products/hayamax/hayamax-identity.webp",
    description:
      "Personalização para uma experiência visual alinhada ao perfil do usuário.",
    introduction:
      "A HayaMax Identity foi desenvolvida com foco em personalização, considerando características individuais para proporcionar uma experiência visual mais adequada ao perfil de cada usuário.",
    highlights: [
      "Personalização visual",
      "Design orientado ao perfil do usuário",
      "Experiência progressiva individualizada",
    ],
  },

  {
    slug: "hayamax-premium",
    name: "HayaMax Premium",
    shortName: "Premium",
    category: "Progressivas",
    image: "/products/hayamax/hayamax-premium.webp",
    description:
      "Tecnologia e sofisticação para uma experiência visual de alto nível.",
    introduction:
      "A HayaMax Premium reúne tecnologia e precisão em uma solução progressiva desenvolvida para proporcionar uma experiência visual sofisticada e confortável.",
    highlights: [
      "Tecnologia de alto desempenho",
      "Conforto visual avançado",
      "Experiência progressiva premium",
    ],
  },

  {
    slug: "hayamax-optivision-ia",
    name: "HayaMax OptiVision IA",
    shortName: "OptiVision IA",
    category: "Progressivas",
    image: "/products/hayamax/optivision-IA-banner.webp",
    description:
      "A inteligência artificial aplicada à visão.",
    introduction:
      "HayaMax OptiVision IA representa uma nova geração de lentes progressivas, desenvolvida para unir hiperpersonalização, tecnologia avançada e decisões técnicas orientadas por inteligência artificial.",
    highlights: [
      "Hiperpersonalização baseada em hábitos",
      "Consideração do estilo de vida do usuário",
      "Decisões técnicas orientadas por IA",
    ],
    featured: true,
    launch: true,
  },

  {
    slug: "hayamax-work",
    name: "HayaMax Work",
    shortName: "Work",
    category: "Soluções Visuais",
    image: "/products/hayamax/hayamax-work-horizontal.webp",
    description:
      "Uma solução visual desenvolvida para as demandas das atividades profissionais.",
    introduction:
      "A HayaMax Work foi desenvolvida para oferecer uma experiência visual adequada às atividades de trabalho e às diferentes demandas da visão em ambientes profissionais.",
    highlights: [
      "Conforto para atividades profissionais",
      "Experiência visual funcional",
      "Solução para diferentes rotinas de trabalho",
    ],
  },

  {
  slug: "hayamax-easy-read",
  name: "HayaMax Easy Read",
  shortName: "Easy Read",
  category: "Soluções Visuais",
  image: "/products/hayamax/hayamax-easy-read-horizontal.webp",
  description:
    "Conforto e praticidade para as necessidades de visão próxima.",
  introduction:
    "A HayaMax Easy Read é uma solução desenvolvida para proporcionar conforto visual em atividades de visão próxima, oferecendo praticidade para diferentes momentos do dia.",
  highlights: [
    "Conforto para visão próxima",
    "Praticidade no uso diário",
    "Experiência visual adequada às atividades de perto",
  ],
},

  {
    slug: "hayamax-single",
    name: "HayaMax Single",
    shortName: "Single",
    category: "Soluções Visuais",
    image: "/products/hayamax/hayamax-single.webp",
    description:
      "Precisão e qualidade visual em uma solução de visão simples.",
    introduction:
      "A HayaMax Single foi desenvolvida para oferecer precisão e qualidade visual em uma solução monofocal alinhada à tecnologia da família HayaMax.",
    highlights: [
      "Precisão visual",
      "Tecnologia HayaMax",
      "Qualidade para o uso diário",
    ],
  },

  {
    slug: "hayamax-myo-safe",
    name: "HayaMax Myo Safe",
    shortName: "Myo Safe",
    category: "Soluções Visuais",
    image: "/products/hayamax/hayamax-myo-safe.webp",
    description:
      "Tecnologia dedicada a uma solução visual especializada.",
    introduction:
      "A HayaMax Myo Safe integra o portfólio de soluções especiais HayaMax, oferecendo uma proposta tecnológica desenvolvida para necessidades visuais específicas.",
    highlights: [
      "Solução visual especializada",
      "Tecnologia dedicada",
      "Integração ao portfólio HayaMax",
    ],
  },
];

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}
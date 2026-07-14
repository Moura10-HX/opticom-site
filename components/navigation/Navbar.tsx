import Image from "next/image";
import PartnerButton from "./PartnerButton";

export default function Navbar() {
  return (
    <div className="mx-auto flex h-24 max-w-7xl items-center justify-between px-6">

      <Image
        src="/logos/logo.svg"
        alt="Opticom"
        width={180}
        height={60}
      />

      <nav className="hidden gap-10 font-medium text-[#1b2c59] lg:flex">

        <a href="#">Produtos</a>

        <a href="#">Tratamentos</a>

        <a href="#">Tecnologia</a>

        <a href="#">Empresa</a>

        <a href="#">Blog</a>

        <a href="#">Contato</a>

      </nav>

      <PartnerButton />

    </div>
  );
}
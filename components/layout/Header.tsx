export default function Header() {
  return (
    <header className="w-full h-24 border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-8">

        <h1 className="text-3xl font-bold text-blue-900">
          OPTICOM
        </h1>

        <nav className="hidden gap-10 lg:flex">
          <a href="#">Produtos</a>
          <a href="#">Tratamentos</a>
          <a href="#">Tecnologia</a>
          <a href="#">Empresa</a>
          <a href="#">Blog</a>
          <a href="#">Contato</a>
        </nav>

        <button className="rounded-md bg-blue-900 px-6 py-3 text-white">
          Área do Parceiro
        </button>

      </div>
    </header>
  );
}
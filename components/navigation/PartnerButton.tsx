import { User } from "lucide-react";

export default function PartnerButton() {
  return (
    <button
      className="
      flex
      items-center
      gap-2
      rounded-md
      bg-[#003A8C]
      px-5
      py-3
      text-white
      transition
      hover:bg-[#002d6e]
      "
    >
      <User size={18} />

      <span className="font-medium">
        Área do Parceiro
      </span>
    </button>
  );
}
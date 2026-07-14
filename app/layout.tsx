import "./globals.css";

export const metadata = {
  title: "Opticom",
  description: "Laboratório Óptico",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
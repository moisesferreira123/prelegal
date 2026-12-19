import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Criador de NDA Mútuo",
  description: "Preencha, visualize e baixe um Mutual NDA em PDF.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}

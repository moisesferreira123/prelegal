"use client";

import dynamic from "next/dynamic";

const NdaCreator = dynamic(
  () => import("@/components/NdaCreator").then((mod) => mod.NdaCreator),
  {
    ssr: false,
    loading: () => (
      <main className="mx-auto flex max-w-7xl px-4 py-8 text-sm text-slate-600 lg:px-8">
        Carregando criador de NDA...
      </main>
    ),
  },
);

export default function HomePage() {
  return <NdaCreator />;
}

import { Suspense } from "react";
import type { Metadata } from "next";
import ArtistasCatalogo from "@/components/ArtistasCatalogo";

export const metadata: Metadata = {
  title: "Catálogo de Artistas | soniqueteflamenco.com",
  description:
    "Explora el elenco de artistas flamencos de soniqueteflamenco.com por categoría de caché y palos, consulta sus fotos y vídeos y envía tu selección.",
};

interface ArtistasPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

function firstParam(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return val[0] || "";
  return val || "";
}

export default async function ArtistasPage({ searchParams }: ArtistasPageProps) {
  const params = await searchParams;
  const rawCanal = (
    firstParam(params.canal) ||
    firstParam(params.origen) ||
    firstParam(params.return)
  )
    .trim()
    .toLowerCase();

  const returnChannel: "whatsapp" | "telegram" | null =
    rawCanal === "whatsapp" || rawCanal === "wa" || rawCanal === "wassap"
      ? "whatsapp"
      : rawCanal === "telegram" || rawCanal === "tg"
        ? "telegram"
        : null;

  const externalRefId = (
    firstParam(params.id) ||
    firstParam(params.ref) ||
    firstParam(params.chat_id)
  ).trim();

  const initialArtistId = (
    firstParam(params.artista) || firstParam(params.artistId)
  ).trim();

  return (
    <main className="min-h-dvh bg-[#FAF7F2]">
      <Suspense
        fallback={
          <div className="min-h-dvh flex items-center justify-center bg-[#FAF7F2] text-sm text-[#5C3A14]">
            Cargando catálogo de artistas...
          </div>
        }
      >
        <ArtistasCatalogo
          standalone
          returnChannel={returnChannel}
          externalRefId={externalRefId}
          initialArtistId={initialArtistId}
        />
      </Suspense>
    </main>
  );
}

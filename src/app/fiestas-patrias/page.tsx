import type { Metadata } from "next";
import { redirect } from "next/navigation";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/lib/seo/schema";
import { BUSINESS } from "@/lib/seo/business";
import FiestasPatriasClient from "./FiestasPatriasClient";
import { enTemporadaDieciochera } from "@/lib/fiestas-patrias";

/**
 * Sección de Fiestas Patrias.
 *
 * Vive en su propia ruta —y no como un filtro de /productos— porque en
 * septiembre "empanadas de pino Ñuñoa" es una búsqueda con volumen propio y
 * necesita una página con título, descripción y contenido que la respalden.
 * Fuera de septiembre la ruta redirige a la portada y sale del sitemap: una
 * página que invita a "anticipar tu pedido para el 18" en diciembre hace ver
 * el sitio abandonado (pedido de Fabri, 04-12-2026). El código se mantiene y
 * la sección vuelve sola el 1 de septiembre.
 */

const TITULO = "Fiestas Patrias | Empanadas de pino y productos para el 18 · Olivo Market Ñuñoa";
const DESCRIPCION =
  "Anticipa tu pedido de Fiestas Patrias en Olivo Market Ñuñoa: empanadas de pino y todo para la mesa del 18. Retiro en Av. José Pedro Alessandri 2010 o despacho en Ñuñoa, Macul, Peñalolén y San Joaquín.";

export const metadata: Metadata = {
  metadataBase: new URL(BUSINESS.url),
  title: TITULO,
  description: DESCRIPCION,
  alternates: { canonical: "/fiestas-patrias" },
  openGraph: {
    locale: "es_CL",
    siteName: BUSINESS.name,
    type: "website",
    title: TITULO,
    description: DESCRIPCION,
    url: "/fiestas-patrias",
  },
};

// El contenido depende del catálogo, que se carga en el cliente; la cáscara
// se revalida cada hora para no quedar pegada en el cache de la CDN.
export const revalidate = 3600;

export default function FiestasPatriasPage() {
  if (!enTemporadaDieciochera()) redirect("/");

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Inicio", path: "/" },
          { name: "Fiestas Patrias", path: "/fiestas-patrias" },
        ])}
      />
      <FiestasPatriasClient />
    </>
  );
}

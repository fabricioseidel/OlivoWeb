"use client";

import Link from "next/link";
import { Instagram, MessageCircle, ShoppingBag, Bike, PartyPopper } from "lucide-react";
import { BUSINESS } from "@/lib/seo/business";
import { APERTURA_WEB } from "@/lib/store-status";

/**
 * Franja de inauguración de la tienda online.
 *
 * Antes de la apertura anuncia el día; desde la apertura y hasta fin de año
 * celebra que ya se puede comprar. En los dos casos deja a mano los tres
 * canales donde ya estamos: Instagram, Uber Eats y WhatsApp.
 */
export const FIN_INAUGURACION = new Date("2027-01-01T00:00:00-03:00");

export function enInauguracion(ahora: Date = new Date()): boolean {
  return ahora.getTime() < FIN_INAUGURACION.getTime();
}

export default function Inauguracion() {
  const ahora = new Date();
  if (!enInauguracion(ahora)) return null;
  const abierta = ahora.getTime() >= APERTURA_WEB.getTime();

  const whatsapp = `https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent(
    "Hola Olivo Market, vengo de la página web"
  )}`;

  return (
    <section aria-labelledby="inauguracion-titulo" className="bg-brand-50 border-b border-brand-100">
      <div className="max-w-7xl mx-auto px-4 py-6 md:py-8 flex flex-col md:flex-row md:items-center gap-5">
        <div className="flex-1">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-3 py-1 text-xs font-bold text-white">
            <PartyPopper className="h-3.5 w-3.5" aria-hidden="true" />
            {abierta ? "Inauguración" : "Inauguramos el lunes 7 de diciembre"}
          </p>
          <h2 id="inauguracion-titulo" className="mt-2 text-xl md:text-2xl font-black text-brand-900">
            {abierta ? "¡Ya puedes comprar en olivomarket.cl!" : "Muy pronto: tu minimarket de barrio, ahora online"}
          </h2>
          <p className="mt-1 text-sm md:text-base text-brand-900/80">
            {abierta
              ? "Arma tu pedido aquí y elige despacho en Ñuñoa o retiro gratis en el local. Lunes a viernes, de 10:00 a 19:00."
              : "Desde el lunes podrás pedir aquí con despacho en Ñuñoa o retiro gratis en el local. Mientras tanto, escríbenos por WhatsApp."}
          </p>
        </div>

        <ul className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2" aria-label="Dónde encontrarnos">
          <li>
            <Link
              href="/productos"
              className="flex items-center justify-center gap-2 rounded-xl bg-brand-boton px-4 py-2.5 text-sm font-bold text-brand-contraste hover:bg-brand-700 transition-colors"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              Ver productos
            </Link>
          </li>
          <li>
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-bold text-white hover:opacity-90 transition-opacity"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </a>
          </li>
          <li>
            <a
              href={BUSINESS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl bg-white border border-brand-200 px-4 py-2.5 text-sm font-bold text-brand-900 hover:bg-brand-100 transition-colors"
            >
              <Instagram className="h-4 w-4" aria-hidden="true" />
              @olivomarkett
            </a>
          </li>
          <li>
            <a
              href={BUSINESS.uberEats}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl bg-black px-4 py-2.5 text-sm font-bold text-white hover:bg-neutral-800 transition-colors"
            >
              <Bike className="h-4 w-4" aria-hidden="true" />
              Uber Eats
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}

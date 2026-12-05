import { describe, it, expect } from "vitest";
import {
  pickupOrderMessage,
  productPickupOrderMessage,
  whatsappLink,
} from "@/utils/whatsapp";

describe("pedido por WhatsApp para retirar en el local", () => {
  it("lista cada producto con su subtotal y el total referencial", () => {
    const msg = pickupOrderMessage(
      [
        { name: "Harina PAN Blanca", quantity: 2, price: 1800 },
        { name: "Maltín Polar 355 ml", quantity: 3, price: 1800 },
      ],
      9000
    );
    expect(msg).toContain("Quiero hacer este pedido en Olivo Market");
    expect(msg).toContain("• 2 × Harina PAN Blanca — $3.600");
    expect(msg).toContain("• 3 × Maltín Polar 355 ml — $5.400");
    expect(msg).toContain("Total referencial: $9.000");
    expect(msg).toContain("¿Me confirman si está disponible?");
  });

  it("con el carrito vacío igual deja un saludo útil", () => {
    expect(pickupOrderMessage([], 0)).toContain("retirar en el local");
  });

  it("el pedido de un solo producto usa la cantidad elegida", () => {
    const msg = productPickupOrderMessage({ name: "Pirulin lata 300 Gr", price: 8500 }, 2);
    expect(msg).toContain("• 2 × Pirulin lata 300 Gr — $17.000");
    expect(msg).toContain("Total referencial: $17.000");
  });

  it("el enlace va al número del local con el texto codificado", () => {
    const link = whatsappLink("+56 9 2063 9745", productPickupOrderMessage({ name: "Queque", price: 1000 }));
    expect(link.startsWith("https://wa.me/56920639745?text=")).toBe(true);
    expect(decodeURIComponent(link.split("?text=")[1])).toContain("1 × Queque");
  });
});

import { describe, it, expect, vi, beforeEach } from "vitest";

/**
 * Cupón premio (`full_cart`): el ganador del concurso de Instagram recibe dos
 * cupones de $25.000. Es plata a favor, no una promoción: cubre productos en
 * oferta, nunca el envío, y no puede descontar más que el subtotal.
 */

const cupon = {
  id: 1,
  code: "PREMIO25-TEST",
  name: "Premio concurso",
  discount_type: "full_cart",
  discount_value: 25000,
  min_purchase: 0,
  max_uses: 1,
  uses_count: 0,
  max_uses_per_customer: 1,
  valid_from: "2026-12-01T00:00:00Z",
  valid_until: null,
  is_active: true,
  applies_to: "all",
  applies_to_ids: [],
  auto_apply: false,
  created_at: "2026-12-05T00:00:00Z",
};

vi.mock("@/lib/supabase-server", () => {
  const consulta: any = {
    select: () => consulta,
    eq: () => consulta,
    ilike: () => consulta,
    maybeSingle: async () => ({ data: cupon, error: null }),
    then: (ok: any) => ok({ count: 0, error: null }),
  };
  return { supabaseServer: { from: () => consulta } };
});

describe("cupón premio (full_cart)", () => {
  beforeEach(() => vi.resetModules());

  it("descuenta el monto completo aunque todo el carrito esté en oferta", async () => {
    const { validateCoupon } = await import("@/server/coupon.service");
    // Subtotal $30.000, todo rebajado: la base descontable de promociones es 0.
    const r = await validateCoupon("PREMIO25-TEST", 30000, undefined, 0);
    expect(r.valid).toBe(true);
    expect(r.discount).toBe(25000);
  });

  it("no descuenta más que el subtotal de productos", async () => {
    const { validateCoupon } = await import("@/server/coupon.service");
    const r = await validateCoupon("PREMIO25-TEST", 18000, undefined, 18000);
    expect(r.discount).toBe(18000);
  });
});

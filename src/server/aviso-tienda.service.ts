/**
 * Aviso a la tienda de un pedido web pagado.
 *
 * El panel suena si está abierto y la caja (Olivo POS) lo muestra e imprime,
 * pero si ninguna de las dos está mirando, el correo es el respaldo: llega al
 * teléfono aunque nadie tenga la web abierta. Un flash trae al repartidor de
 * Uber en minutos, así que el asunto dice primero el tipo de envío.
 */
import { supabaseServer } from '@/lib/supabase-server';
import { BUSINESS } from '@/lib/seo/business';
import { sendEmail } from '@/server/email.service';

const ENVIO: Record<string, string> = {
  flash: 'FLASH (Uber ya viene)',
  agendado: 'Despacho agendado',
  pickup: 'Retiro en el local',
};

const clp = (n: unknown) => `$${Math.round(Number(n) || 0).toLocaleString('es-CL')}`;
const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export async function avisarTiendaPedidoPagado(orderId: string): Promise<void> {
  try {
    const { data: o } = await supabaseServer
      .from('orders')
      .select('id, total, shipping_method, payment_method, shipping_address, order_items(name, quantity, price)')
      .eq('id', orderId)
      .maybeSingle();
    if (!o) return;
    const dir = (o.shipping_address ?? {}) as Record<string, any>;
    const numero = String(o.id).replace(/-/g, '').slice(0, 6).toUpperCase();
    const envio = ENVIO[String(o.shipping_method)] ?? 'Despacho';
    const items = ((o as any).order_items ?? []) as { name: string; quantity: number; price: number }[];
    const filas = items
      .map((i) => `<tr><td>${esc(i.quantity)} ×</td><td>${esc(i.name)}</td><td align="right">${clp(i.price * i.quantity)}</td></tr>`)
      .join('');
    const html = `
      <h2 style="margin:0 0 8px">Pedido web #${numero} · ${esc(envio)}</h2>
      <p style="margin:0 0 12px">${esc(dir.fullName || 'Cliente')} · ${esc(dir.phone || '')}<br>
      ${o.shipping_method === 'pickup' ? 'Retira en el local' : esc([dir.address, dir.apartment && `Depto ${dir.apartment}`, dir.city].filter(Boolean).join(', '))}
      ${dir.deliveryDate ? `<br>Entrega: ${esc(dir.deliveryDate)} ${esc(dir.deliveryTimeSlot || '')}` : ''}</p>
      <table cellpadding="4" style="border-collapse:collapse">${filas}</table>
      <p style="margin:12px 0"><strong>Total: ${clp(o.total)}</strong> (${o.payment_method === 'cupon' ? 'cupón, sin cobro' : 'pagado con Mercado Pago'})</p>
      <p><a href="https://www.olivomarket.cl/admin/pedidos/${esc(o.id)}">Abrir el pedido en el panel</a></p>`;
    await sendEmail({
      to: BUSINESS.email,
      toName: BUSINESS.name,
      subject: `🛒 Pedido web #${numero} · ${envio} · ${clp(o.total)}`,
      html,
      metadata: { tipo: 'aviso-tienda-pedido', orderId: o.id },
    });
  } catch (e) {
    console.warn('[Aviso tienda] No se pudo avisar el pedido', orderId, e);
  }
}

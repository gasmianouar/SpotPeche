/**
 * LIMITE PAR ADRESSE IP ET PAR JOUR (protection du quota gratuit de Cloudflare).
 * Sans elle, n'importe qui pourrait vider en quelques minutes les ~170 analyses gratuites
 * du jour, et tous les pêcheurs repasseraient à l'estimation locale.
 * Seuls les vrais appels au modèle comptent : une réponse servie par le cache est gratuite.
 *
 * Un « Durable Object » par adresse IP garde le compteur du jour (offre gratuite de Cloudflare).
 */

export interface DailyUsage {
  day: string;
  count: number;
}

/** Règle pure (testable) : on remet à zéro chaque jour, on refuse au-delà de la limite. */
export function consumeDaily(saved: DailyUsage | undefined, today: string, limit: number) {
  const current = saved && saved.day === today ? saved : { day: today, count: 0 };
  if (current.count >= limit) return { allowed: false, next: current };
  return { allowed: true, next: { day: today, count: current.count + 1 } };
}

/** Le compteur d'une adresse IP. Un seul à la fois traite les demandes : pas de course possible. */
export class IpQuota {
  constructor(private readonly state: DurableObjectState) {}

  async fetch(request: Request): Promise<Response> {
    const limit = Number(new URL(request.url).searchParams.get('limit')) || 10;
    const today = new Date().toISOString().slice(0, 10);
    const saved = await this.state.storage.get<DailyUsage>('usage');
    const { allowed, next } = consumeDaily(saved, today, limit);
    if (allowed) await this.state.storage.put('usage', next);
    return new Response(JSON.stringify({ allowed }), { headers: { 'content-type': 'application/json' } });
  }
}

/**
 * Demande une analyse de plus pour cette adresse IP.
 * En cas de panne du compteur, on laisse passer : le quota de Cloudflare reste de toute façon plafonné.
 */
export async function allowedForIp(namespace: DurableObjectNamespace | undefined, ip: string, limit: number) {
  if (!namespace) return true;
  try {
    const stub = namespace.get(namespace.idFromName(ip));
    const response = await stub.fetch(`https://quota.spot.internal/consume?limit=${limit}`);
    const body = (await response.json()) as { allowed?: boolean };
    return body.allowed !== false;
  } catch {
    return true;
  }
}

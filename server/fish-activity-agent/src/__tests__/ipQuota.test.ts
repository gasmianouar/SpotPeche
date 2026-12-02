import { allowedForIp, consumeDaily } from '../ipQuota';

describe('limite d’analyses par adresse IP et par jour', () => {
  it('compte les analyses du jour et refuse au-delà de la limite', () => {
    let saved;
    const answers: boolean[] = [];
    for (let i = 0; i < 4; i++) {
      const { allowed, next } = consumeDaily(saved, '2026-12-02', 3);
      answers.push(allowed);
      saved = next;
    }
    expect(answers).toEqual([true, true, true, false]);
  });

  it('repart à zéro le lendemain', () => {
    const { allowed, next } = consumeDaily({ day: '2026-12-02', count: 10 }, '2026-12-03', 10);
    expect(allowed).toBe(true);
    expect(next).toEqual({ day: '2026-12-03', count: 1 });
  });

  it('interroge le compteur de CETTE adresse, et laisse passer si le compteur est en panne', async () => {
    const names: string[] = [];
    const namespace = (reply: () => Promise<Response>) => ({
      idFromName: (name: string) => (names.push(name), { name }),
      get: () => ({ fetch: reply }),
    });
    expect(await allowedForIp(namespace(async () => Response.json({ allowed: false })), '1.2.3.4', 10)).toBe(false);
    expect(names).toEqual(['1.2.3.4']);
    expect(await allowedForIp(namespace(async () => Response.json({ allowed: true })), '1.2.3.4', 10)).toBe(true);
    expect(await allowedForIp(namespace(() => Promise.reject(new Error('panne'))), '1.2.3.4', 10)).toBe(true);
    expect(await allowedForIp(undefined, '1.2.3.4', 10)).toBe(true);
  });
});

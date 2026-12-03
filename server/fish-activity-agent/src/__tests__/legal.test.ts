import { CONTACT_EMAIL, legalPageResponse } from '../legal';

describe('pages légales publiques (Google Play)', () => {
  it.each(['/confidentialite', '/privacy', '/conditions', '/terms', '/suppression-compte', '/delete-account', '/confidentialite/'])(
    'sert %s en HTML',
    async (path) => {
      const response = legalPageResponse('GET', path);
      expect(response).not.toBeNull();
      expect(response!.headers.get('content-type')).toContain('text/html');
      const html = await response!.text();
      expect(html).toContain(CONTACT_EMAIL);
      expect(html).toContain('id="en"');
    },
  );

  it('laisse les routes de l’agent IA et les autres méthodes au reste du serveur', () => {
    expect(legalPageResponse('POST', '/confidentialite')).toBeNull();
    expect(legalPageResponse('GET', '/forecast')).toBeNull();
    expect(legalPageResponse('GET', '/')).toBeNull();
  });
});

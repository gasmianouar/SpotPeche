import {
  BadModelOutputError,
  BadRequestError,
  buildAnthropicBody,
  buildWorkersAiInput,
  cacheKeyFor,
  DEFAULT_MODEL,
  extractForecast,
  extractWorkersAiForecast,
  OUTPUT_SCHEMA,
  parseClientRequest,
} from '../agent';

const validBody = () => ({
  latitude: 48.7812,
  longitude: 2.4455,
  hours: [
    { time: '2026-11-23T16:00', temperature: 9, pressure: 1014.2, wind: 12, sky: 'overcast' },
    { time: '2026-11-23T17:00', temperature: 8, pressure: 1013.8, wind: 10, sky: 'storm' },
  ],
  sun: [{ date: '2026-11-23', sunrise: '2026-11-23T08:10', sunset: '2026-11-23T17:00' }],
  moon: { name: 'Pleine lune', ageInDays: 14.5 },
  species: ['Sandre', 'Brochet'],
  community: { activityVotes: { good: 3, medium: 1, none: 0 }, reliability: { reliable: 2, soSo: 0, wrong: 1 } },
});

const apiReply = (payload: object, extra: object = {}) => ({
  model: 'claude-fable-5-2',
  stop_reason: 'end_turn',
  content: [
    { type: 'thinking', thinking: '…' },
    { type: 'text', text: JSON.stringify(payload) },
  ],
  ...extra,
});

describe('serveur de l’agent : requête', () => {
  it('accepte une requête valide', () => {
    expect(parseClientRequest(validBody()).hours).toHaveLength(2);
  });

  it('refuse les données invalides ou trop grosses', () => {
    expect(() => parseClientRequest({ ...validBody(), latitude: 120 })).toThrow(BadRequestError);
    expect(() => parseClientRequest({ ...validBody(), hours: [] })).toThrow(BadRequestError);
    expect(() => parseClientRequest({ ...validBody(), species: Array(30).fill('x') })).toThrow(BadRequestError);
    const badSky = validBody();
    (badSky.hours[0] as { sky: string }).sky = 'tempête de grenouilles';
    expect(() => parseClientRequest(badSky)).toThrow(BadRequestError);
  });
});

describe('serveur de l’agent : appel à Claude', () => {
  it('impose le modèle, la consigne et le schéma JSON de sortie', () => {
    const body = buildAnthropicBody(parseClientRequest(validBody()), DEFAULT_MODEL);

    expect(body.model).toBe('claude-haiku-5-5');
    expect(body.system).toContain('halieute');
    expect(body.output_config).toEqual({ format: { type: 'json_schema', schema: OUTPUT_SCHEMA } });
    expect(body.messages[0].content).toContain('"species":["Sandre","Brochet"]');
  });

  it('lit le JSON du bloc texte et vérifie chaque heure', () => {
    const request = parseClientRequest(validBody());
    const forecast = extractForecast(
      apiReply({
        index_score: 4,
        summary: 'Crépuscule prometteur.',
        reasons: ['Pression en baisse', 'Orage vers 17h', 'Pleine lune', 'trop'],
        hourly: [
          { time: '2026-11-23T16:00', score: 82 },
          { time: '2026-11-23T17:00', score: 3 },
        ],
        best_window_start: '2026-11-23T16:00',
        best_window_end: '2026-11-23T17:00',
        confidence: 'high',
      }),
      request,
    );

    expect(forecast.model).toBe('claude-fable-5-2');
    expect(forecast.hourly).toEqual([
      { time: '2026-11-23T16:00', score: 82 },
      { time: '2026-11-23T17:00', score: 3 },
    ]);
    expect(forecast.reasons).toHaveLength(3);
  });

  it('refuse une réponse incomplète, coupée ou refusée', () => {
    const request = parseClientRequest(validBody());
    const partial = { index_score: 3, summary: '', reasons: [], hourly: [{ time: '2026-11-23T16:00', score: 50 }] };

    expect(() => extractForecast(apiReply(partial), request)).toThrow(BadModelOutputError);
    expect(() => extractForecast(apiReply(partial, { stop_reason: 'max_tokens' }), request)).toThrow(BadModelOutputError);
    expect(() => extractForecast({ content: [] }, request)).toThrow(BadModelOutputError);
  });

  it('même spot (à 100 m près) et mêmes conditions → même clé de cache', () => {
    const a = parseClientRequest(validBody());
    const b = parseClientRequest({ ...validBody(), latitude: 48.78121, species: ['Brochet', 'Sandre'] });
    const c = parseClientRequest({ ...validBody(), latitude: 48.79 });

    expect(cacheKeyFor(a, DEFAULT_MODEL)).toBe(cacheKeyFor(b, DEFAULT_MODEL));
    expect(cacheKeyFor(a, DEFAULT_MODEL)).not.toBe(cacheKeyFor(c, DEFAULT_MODEL));
  });
});

describe('serveur de l’agent : modèle gratuit (Workers AI)', () => {
  const payload = {
    index_score: 3,
    summary: 'Fin de journée correcte.',
    reasons: ['Pression stable'],
    hourly: [
      { time: '2026-11-23T16:00', score: 61 },
      { time: '2026-11-23T17:00', score: 4 },
    ],
    best_window_start: '2026-11-23T16:00',
    best_window_end: '2026-11-23T17:00',
    confidence: 'medium',
  };
  const model = '@cf/google/gemma-4-26b-a4b-it';

  it('envoie la consigne, les données et le schéma, ou la consigne seule en secours', () => {
    const input = buildWorkersAiInput(parseClientRequest(validBody()));
    expect(input.messages[0].content).toContain('UNIQUEMENT un objet JSON');
    expect(input.messages[1].content).toContain('Sandre');
    expect(input.response_format?.json_schema.schema).toBe(OUTPUT_SCHEMA);
    expect(buildWorkersAiInput(parseClientRequest(validBody()), false).response_format).toBeUndefined();
  });

  it('lit les trois formes de réponse et affiche un nom de modèle court', () => {
    const request = parseClientRequest(validBody());
    const chat = { choices: [{ message: { content: JSON.stringify(payload) } }] };
    const fenced = { response: '```json\n' + JSON.stringify(payload) + '\n```' };
    const decoded = { response: payload };
    for (const reply of [chat, fenced, decoded]) {
      const forecast = extractWorkersAiForecast(reply, request, model);
      expect(forecast.model).toBe('gemma-4-26b-a4b-it');
      expect(forecast.hourly.map((h) => h.score)).toEqual([61, 4]);
    }
  });

  it('refuse une réponse vide, sans JSON ou incomplète', () => {
    const request = parseClientRequest(validBody());
    expect(() => extractWorkersAiForecast({}, request, model)).toThrow(BadModelOutputError);
    expect(() => extractWorkersAiForecast({ response: 'Je ne sais pas.' }, request, model)).toThrow(BadModelOutputError);
    const partial = { ...payload, hourly: [payload.hourly[0]] };
    expect(() => extractWorkersAiForecast({ response: partial }, request, model)).toThrow(BadModelOutputError);
  });
});

/** Le strict nécessaire des types Cloudflare Workers (évite une dépendance de plus). */
interface CacheStorage {
  /** Cache partagé du centre de données Cloudflare. */
  readonly default: Cache;
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}

/** Lien Workers AI : modèles open source hébergés par Cloudflare (offre gratuite quotidienne). */
interface WorkersAi {
  run(model: string, input: unknown): Promise<unknown>;
}

/** Durable Objects (offre gratuite, stockage SQLite) : le strict nécessaire pour le compteur par IP. */
interface DurableObjectState {
  storage: {
    get<T>(key: string): Promise<T | undefined>;
    put(key: string, value: unknown): Promise<void>;
  };
}
interface DurableObjectId {}
interface DurableObjectStub {
  fetch(input: string | Request, init?: RequestInit): Promise<Response>;
}
interface DurableObjectNamespace {
  idFromName(name: string): DurableObjectId;
  get(id: DurableObjectId): DurableObjectStub;
}

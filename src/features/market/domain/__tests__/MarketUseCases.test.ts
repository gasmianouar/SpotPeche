import { InMemoryBlockRepository } from '@/features/moderation/data/InMemoryBlockRepository';

import {
  InMemoryMarketListingRepository,
  InMemoryMarketMessageRepository,
  InMemorySavedListingRepository,
} from '../../data/InMemoryMarketRepositories';
import { parsePriceCents, type MarketListing } from '../entities/MarketListing';
import {
  ContactSeller,
  ContactSellerError,
  GetMarketListings,
  ListingValidationError,
  MarkListingSold,
  PublishListing,
  ToggleSavedListing,
} from '../usecases/MarketUseCases';

const ME = { id: 'me', name: 'Moi', photoUrl: null };
const KARIM = { id: 'karim', name: 'Karim B.', photoUrl: null };

function listing(id: string, seller = KARIM, extra: Partial<MarketListing> = {}): MarketListing {
  return { id, seller, priceCents: 6500, description: 'Canne 2,40 m', photoUris: ['a.jpg'], createdAt: 1000, soldAt: null, ...extra };
}

let nextId = 0;
const ids = { next: () => `id-${++nextId}` };

describe('parsePriceCents', () => {
  it('lit les prix écrits à la française ou à l’anglaise', () => {
    expect(parsePriceCents('65')).toBe(6500);
    expect(parsePriceCents('65,5')).toBe(6550);
    expect(parsePriceCents('65.50 €')).toBe(6550);
    expect(parsePriceCents('1 200')).toBe(120000);
    expect(parsePriceCents('0')).toBe(0);
  });

  it('refuse ce qui n’est pas un prix', () => {
    for (const bad of ['', 'abc', '-5', '12,345', '100001', '1.2.3']) expect(parsePriceCents(bad)).toBeNull();
  });
});

describe('PublishListing', () => {
  const input = { priceText: '65', description: 'Canne spinning et moulinet 3000', photoUris: ['p1.jpg', 'p2.jpg'] };

  it('publie une annonce avec le vendeur connecté', async () => {
    const repo = new InMemoryMarketListingRepository();
    const result = await new PublishListing(repo, ids, () => new Date(5000)).execute(input, ME);

    expect(result).toMatchObject({ seller: ME, priceCents: 6500, photoUris: ['p1.jpg', 'p2.jpg'], createdAt: 5000, soldAt: null });
    expect(await repo.getById(result.id)).toEqual(result);
  });

  it.each([
    ['photos', { photoUris: [] }],
    ['photos', { photoUris: ['1', '2', '3', '4'] }],
    ['price', { priceText: '' }],
    ['price', { priceText: 'gratuit' }],
    ['description', { description: 'court' }],
  ])('refuse une annonce sans %s valable', async (field, change) => {
    const publish = new PublishListing(new InMemoryMarketListingRepository(), ids);
    await expect(publish.execute({ ...input, ...change }, ME)).rejects.toMatchObject({ field });
  });

  it('limite à 10 annonces en vente par personne (les vendues ne comptent pas)', async () => {
    const existing = Array.from({ length: 10 }, (_, i) => listing(`l${i}`, ME, { soldAt: i === 0 ? 1 : null }));
    const repo = new InMemoryMarketListingRepository(existing);
    const publish = new PublishListing(repo, ids);

    await publish.execute(input, ME);
    await expect(publish.execute(input, ME)).rejects.toMatchObject({ field: 'limit' });
  });

  it('accepte une longue description (pas de maximum)', async () => {
    const repo = new InMemoryMarketListingRepository();
    const long = 'Canne et moulinet. '.repeat(200);
    const result = await new PublishListing(repo, ids).execute({ ...input, description: long }, ME);
    expect(result.description).toBe(long.trim());
  });

  it('refuse sans être connecté', async () => {
    const publish = new PublishListing(new InMemoryMarketListingRepository(), ids);
    await expect(publish.execute(input, { ...ME, id: '' })).rejects.toBeInstanceOf(ListingValidationError);
  });
});

describe('GetMarketListings', () => {
  it('la plus récente d’abord, sans les vendeurs bloqués, avec « à moi » et « gardée »', async () => {
    const repo = new InMemoryMarketListingRepository([
      listing('old', KARIM, { createdAt: 1 }),
      listing('mine', ME, { createdAt: 3 }),
      listing('troll', { id: 'troll', name: 'Troll', photoUrl: null }, { createdAt: 2 }),
    ]);
    const blocks = new InMemoryBlockRepository();
    await blocks.block({ blockerId: 'me', blockedId: 'troll', blockedName: 'Troll', createdAt: 0 });
    const saved = new InMemorySavedListingRepository();
    await new ToggleSavedListing(saved).execute('me', 'old', true);

    const result = await new GetMarketListings(repo, blocks, saved).execute('me');

    expect(result.map((v) => [v.listing.id, v.isMine, v.isSaved])).toEqual([
      ['mine', true, false],
      ['old', false, true],
    ]);
  });
});

describe('ContactSeller', () => {
  it('envoie un message privé au vendeur', async () => {
    const messages = new InMemoryMarketMessageRepository();
    const contact = new ContactSeller(new InMemoryMarketListingRepository([listing('l1')]), messages, ids, () => new Date(9));

    await contact.execute('l1', '  Toujours disponible ?  ', { id: 'me', name: 'Moi' });

    expect(messages.items).toEqual([
      expect.objectContaining({ listingId: 'l1', senderId: 'me', recipientId: 'karim', text: 'Toujours disponible ?', createdAt: 9 }),
    ]);
  });

  it.each([
    ['empty', 'l1', '   '],
    ['tooLong', 'l1', 'x'.repeat(501)],
    ['notFound', 'nope', 'Bonjour'],
    ['sold', 'sold', 'Bonjour'],
    ['own', 'mine', 'Bonjour'],
  ])('refuse : %s', async (reason, listingId, text) => {
    const repo = new InMemoryMarketListingRepository([listing('l1'), listing('sold', KARIM, { soldAt: 5 }), listing('mine', ME)]);
    const contact = new ContactSeller(repo, new InMemoryMarketMessageRepository(), ids);
    await expect(contact.execute(listingId, text, { id: 'me', name: 'Moi' })).rejects.toEqual(new ContactSellerError(reason as never));
  });
});

describe('MarkListingSold', () => {
  it('seul le vendeur peut marquer son annonce comme vendue', async () => {
    const repo = new InMemoryMarketListingRepository([listing('l1')]);
    const markSold = new MarkListingSold(repo, () => new Date(42));

    await expect(markSold.execute('l1', 'me')).rejects.toThrow();
    await markSold.execute('l1', 'karim');
    expect((await repo.getById('l1'))?.soldAt).toBe(42);
  });
});

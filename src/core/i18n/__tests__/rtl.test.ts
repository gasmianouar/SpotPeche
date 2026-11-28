const mockReload = jest.fn(() => Promise.resolve());
jest.mock('expo', () => ({ reloadAppAsync: (...args: unknown[]) => mockReload(...(args as [])) }));

const mockI18n = { isRTL: false, allowRTL: jest.fn(), forceRTL: jest.fn() };
jest.mock('react-native', () => ({
  get I18nManager() {
    return mockI18n;
  },
}));

// eslint-disable-next-line import/first
import { applyLayoutDirection } from '../rtl';

beforeEach(() => {
  jest.clearAllMocks();
  mockI18n.isRTL = false;
});

describe('applyLayoutDirection', () => {
  it('français déjà de gauche à droite : réenregistre le sens, sans redémarrer', () => {
    expect(applyLayoutDirection('fr')).toBe(false);
    expect(mockI18n.allowRTL).toHaveBeenCalledWith(false);
    expect(mockI18n.forceRTL).toHaveBeenCalledWith(false);
    expect(mockReload).not.toHaveBeenCalled();
  });

  it('passage à l’arabe : enregistre « droite à gauche » et redémarre (marche en production)', () => {
    expect(applyLayoutDirection('ar')).toBe(true);
    expect(mockI18n.forceRTL).toHaveBeenCalledWith(true);
    expect(mockReload).toHaveBeenCalledTimes(1);
  });

  it('app restée inversée alors que la langue est le français : remet de gauche à droite et redémarre', () => {
    mockI18n.isRTL = true;
    expect(applyLayoutDirection('fr')).toBe(true);
    expect(mockI18n.allowRTL).toHaveBeenCalledWith(false);
    expect(mockI18n.forceRTL).toHaveBeenCalledWith(false);
    expect(mockReload).toHaveBeenCalledTimes(1);
  });

  it('arabe déjà de droite à gauche : rien à redémarrer', () => {
    mockI18n.isRTL = true;
    expect(applyLayoutDirection('ar')).toBe(false);
    expect(mockReload).not.toHaveBeenCalled();
  });
});

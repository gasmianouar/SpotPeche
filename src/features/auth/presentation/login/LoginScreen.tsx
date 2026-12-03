import Ionicons from '@expo/vector-icons/Ionicons';
import { StatusBar } from 'expo-status-bar';
import { Image, ImageBackground, Platform, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useI18n } from '@/core/i18n/useI18n';
import { openLegalPage } from '@/core/legalLinks';
import { useLanguageChooser } from '@/core/i18n/useLanguageChooser';
import { colors, fonts, radius, spacing } from '@/core/theme/tokens';

import { LanguagePicker } from './components/LanguagePicker';
import { SocialSignInButton } from './components/SocialSignInButton';
import { useLoginViewModel } from './useLoginViewModel';

// Photo de mer avec son dégradé sombre déjà intégré (le titre reste lisible sans librairie de dégradé).
const HERO = require('../../../../../assets/login-hero.jpg');
const GOOGLE_G = require('../../../../../assets/brand/google-g.png');

/**
 * VUE de l'écran de connexion (écran 1 de la maquette, version pro).
 * - En haut : la photo, le logo, l'accroche.
 * - En dessous, sur fond blanc : « Connexion » et les boutons Google, Apple, Facebook.
 * - En bas : la langue, discrète.
 * Elle lit uiState et appelle signIn : aucune logique métier ici.
 */
export function LoginScreen() {
  const { uiState, signIn } = useLoginViewModel();
  const { t, language, languages } = useI18n();
  const choose = useLanguageChooser();
  const isBusy = uiState.loadingProvider !== null;
  // Photo : 404 px sur un grand écran (maquette), moins sur un petit pour que tout tienne sans défiler.
  const { height } = useWindowDimensions();
  const heroHeight = Math.round(Math.min(404, Math.max(240, height * 0.4)));

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scroll} bounces={false}>
        <ImageBackground source={HERO} resizeMode="cover" style={[styles.hero, { height: heroHeight }]}>
          <SafeAreaView edges={['top']} style={styles.heroInner}>
            <View style={styles.brandRow}>
              <View style={styles.logo}>
                <Ionicons name="location-outline" size={22} color={colors.night} />
              </View>
              <Text style={styles.brand}>Spot</Text>
            </View>
            <View style={styles.promise}>
              <Text accessibilityRole="header" style={styles.title}>
                {t('login.title')}
              </Text>
              <Text style={styles.subtitle}>{t('login.subtitle')}</Text>
            </View>
          </SafeAreaView>
        </ImageBackground>

        <SafeAreaView edges={['bottom']} style={styles.panel}>
          <Text accessibilityRole="header" style={styles.panelTitle}>
            {t('login.signIn')}
          </Text>

          {/* Google : bouton clair avec le « G » officiel, comme le demande Google. */}
          <SocialSignInButton
            label={t('login.continueGoogle')}
            logo={<Image source={GOOGLE_G} style={styles.googleLogo} accessibilityIgnoresInvertColors />}
            backgroundColor={colors.surface}
            foregroundColor={colors.googleText}
            borderColor={colors.borderStrong}
            loading={uiState.loadingProvider === 'google'}
            disabled={isBusy}
            onPress={() => signIn('google')}
          />
          {/* Apple impose « Se connecter avec Apple » sur iOS quand on propose Facebook. */}
          {Platform.OS === 'ios' && (
            <SocialSignInButton
              label={t('login.continueApple')}
              icon="logo-apple"
              backgroundColor={colors.apple}
              loading={uiState.loadingProvider === 'apple'}
              disabled={isBusy}
              onPress={() => signIn('apple')}
            />
          )}
          <SocialSignInButton
            label={t('login.continueFacebook')}
            icon="logo-facebook"
            backgroundColor={colors.facebook}
            loading={uiState.loadingProvider === 'facebook'}
            disabled={isBusy}
            onPress={() => signIn('facebook')}
          />

          {uiState.errorKey && (
            <Text accessibilityRole="alert" style={styles.error}>
              {t(uiState.errorKey)}
            </Text>
          )}

          {/* Liens vers les pages publiques exigées par Google Play (conditions, confidentialité). */}
          <Text style={styles.legal}>
            {t('login.legalBefore')}
            <Text accessibilityRole="link" style={styles.legalLink} onPress={() => openLegalPage('terms')}>
              {t('login.legalTerms')}
            </Text>
            {t('login.legalAnd')}
            <Text accessibilityRole="link" style={styles.legalLink} onPress={() => openLegalPage('privacy')}>
              {t('login.legalPrivacy')}
            </Text>
            {t('login.legalAfter')}
          </Text>

          <View style={styles.footer}>
            <LanguagePicker label={t('login.language')} languages={languages} selected={language} onSelect={choose} />
          </View>
        </SafeAreaView>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  scroll: { flexGrow: 1 },
  hero: { backgroundColor: colors.night },
  heroInner: { flex: 1, paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: spacing.lg },
  logo: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: { fontFamily: fonts.displayBold, fontSize: 26, letterSpacing: -0.5, color: colors.surface },
  promise: { marginTop: 'auto', gap: spacing.sm },
  // textAlign 'left' : en arabe, l'app passe en droite-à-gauche et ce « left » devient la droite.
  title: { fontFamily: fonts.display, fontSize: 26, lineHeight: 32, letterSpacing: -0.3, color: colors.surface, textAlign: 'left' },
  subtitle: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: '#E3EEEF', textAlign: 'left' },
  panel: { flex: 1, backgroundColor: colors.surface, paddingHorizontal: spacing.xl, paddingTop: spacing.lg, gap: spacing.md },
  panelTitle: { fontFamily: fonts.display, fontSize: 19, color: colors.ink, marginBottom: spacing.xs, textAlign: 'left' },
  googleLogo: { width: 20, height: 20 },
  error: {
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    color: colors.danger,
    textAlign: 'center',
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    overflow: 'hidden',
    padding: spacing.sm,
  },
  legal: { fontFamily: fonts.body, fontSize: 12, lineHeight: 18, color: colors.muted, textAlign: 'center', marginTop: spacing.xs },
  legalLink: { fontFamily: fonts.bodySemiBold, color: colors.primary, textDecorationLine: 'underline' },
  footer: { marginTop: 'auto', paddingTop: spacing.sm, paddingBottom: spacing.md },
});

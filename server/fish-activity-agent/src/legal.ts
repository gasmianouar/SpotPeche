/**
 * PAGES LÉGALES PUBLIQUES de l'app Spot (exigées par Google Play), servies en GET par ce serveur :
 *   /confidentialite     → politique de confidentialité
 *   /conditions          → conditions d'utilisation
 *   /suppression-compte  → comment supprimer son compte et ses données
 * Chaque page est en français, puis en anglais. Les liens de l'app pointent ici (src/core/legalLinks.ts).
 * À METTRE À JOUR si l'app collecte de nouvelles données ou utilise un nouveau service.
 */

export const CONTACT_EMAIL = 'anouargasmi@gmail.com';
const UPDATED_FR = '3 décembre 2026';
const UPDATED_EN = 'December 3, 2026';

const page = (title: string, body: string) => `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Spot</title>
<style>
  body { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; max-width: 760px; margin: 0 auto; padding: 24px 20px 64px; color: #12262A; line-height: 1.6; background: #F6F8F8; }
  h1 { font-size: 1.7rem; margin: 0.2em 0 0.1em; }
  h2 { font-size: 1.15rem; margin-top: 1.8em; }
  .updated { color: #5B6F72; font-size: 0.9rem; }
  .lang { margin: 1.2em 0; font-size: 0.95rem; }
  a { color: #0E6E78; }
  hr { border: none; border-top: 1px solid #D5DEDF; margin: 3em 0; }
  li { margin: 0.3em 0; }
  .box { background: #fff; border: 1px solid #D5DEDF; border-radius: 12px; padding: 4px 18px; }
</style>
</head>
<body>
${body}
</body>
</html>`;

const mail = (subject: string) =>
  `<a href="mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}">${CONTACT_EMAIL}</a>`;

export const PRIVACY_HTML = page(
  'Politique de confidentialité',
  `<h1>Politique de confidentialité de Spot</h1>
<p class="updated">Dernière mise à jour : ${UPDATED_FR}</p>
<p class="lang"><a href="#en">English version below</a></p>

<p>Spot est une application de pêche qui permet de repérer et partager des coins de pêche, de consulter la météo et de vendre du matériel entre pêcheurs. Cette page explique quelles données l'application utilise, pourquoi, et comment les supprimer.</p>

<h2>Qui est responsable de vos données ?</h2>
<p>Anouar Gasmi, développeur de l'application Spot. Contact : ${mail('Spot - données personnelles')}.</p>

<h2>Données que nous traitons</h2>
<ul>
  <li><strong>Compte</strong> : quand vous vous connectez avec Google, Facebook ou Apple, nous recevons un identifiant de compte, votre adresse e-mail, votre nom et votre photo de profil. Nous ne recevons jamais votre mot de passe.</li>
  <li><strong>Spots</strong> : nom, position GPS, description, photos, espèces et appâts, avis « Ça mord ? », et leur visibilité (privé ou public).</li>
  <li><strong>Messages et réactions</strong> laissés sur les spots.</li>
  <li><strong>Prises</strong> : vos prises et leurs photos restent enregistrées sur votre téléphone, elles ne sont pas envoyées sur nos serveurs.</li>
  <li><strong>Market</strong> : vos annonces (description, prix, photos) et les messages échangés entre acheteurs et vendeurs.</li>
  <li><strong>Modération</strong> : les utilisateurs que vous bloquez et les signalements que vous envoyez.</li>
  <li><strong>Réglages</strong> : langue, notifications, visibilité par défaut de vos spots.</li>
</ul>

<h2>Votre position</h2>
<p>Spot utilise la position de votre téléphone uniquement quand l'application est ouverte, pour centrer la carte et afficher la météo autour de vous. Votre position en temps réel n'est pas enregistrée sur nos serveurs : seule la position d'un spot que vous choisissez d'enregistrer y est conservée. La position exacte d'un spot privé n'est visible que par vous.</p>

<h2>Photos et appareil photo</h2>
<p>La reconnaissance d'espèces et d'appâts se fait sur votre téléphone : la photo analysée n'est pas envoyée. Les photos que vous ajoutez à un spot, un message ou une annonce sont stockées sur nos serveurs et affichées par des liens temporaires.</p>

<h2>Ce que voient les autres utilisateurs</h2>
<p>Vos spots publics, vos messages et vos annonces sont visibles des autres utilisateurs, avec votre nom et votre photo de profil. Vos spots privés, vos prises et vos réglages ne sont visibles que par vous.</p>

<h2>Pourquoi nous utilisons ces données</h2>
<ul>
  <li>Faire fonctionner l'application : votre compte, vos spots, la carte, la météo, les messages et le Market.</li>
  <li>Assurer la sécurité de la communauté : traitement des signalements, blocages, lutte contre les abus.</li>
</ul>
<p>Spot n'affiche aucune publicité, n'utilise aucun outil de mesure d'audience ou de suivi publicitaire, et ne vend aucune donnée.</p>

<h2>Services utilisés</h2>
<ul>
  <li><strong>Supabase</strong> : hébergement de la base de données, des comptes et des photos.</li>
  <li><strong>Google, Facebook, Apple</strong> : connexion à votre compte.</li>
  <li><strong>Cloudflare</strong> : serveur qui calcule l'activité des poissons. Il reçoit la position du spot arrondie à environ 10 m, la météo, les espèces et les avis des pêcheurs, mais aucune donnée de compte. Votre adresse IP sert uniquement à limiter le nombre d'analyses par jour.</li>
  <li><strong>Open-Meteo</strong> : prévisions météo. Il reçoit les coordonnées du lieu demandé.</li>
  <li><strong>OpenFreeMap</strong> : fond de carte. Comme tout serveur web, il reçoit votre adresse IP et la zone de carte affichée.</li>
</ul>
<p>Certains de ces services peuvent traiter des données hors de l'Union européenne, avec les garanties prévues par le RGPD (clauses contractuelles types).</p>

<h2>Durée de conservation</h2>
<p>Vos données sont conservées tant que votre compte existe. Quand vous supprimez votre compte, elles sont effacées comme décrit sur la page <a href="/suppression-compte">Supprimer son compte</a>.</p>

<h2>Vos droits</h2>
<p>Vous pouvez accéder à vos données, les corriger, les exporter, vous opposer à leur traitement ou les faire effacer en écrivant à ${mail('Spot - mes droits RGPD')}. Vous pouvez supprimer votre compte vous-même dans l'application. Si vous estimez que vos droits ne sont pas respectés, vous pouvez saisir la CNIL (<a href="https://www.cnil.fr">www.cnil.fr</a>).</p>

<h2>Enfants</h2>
<p>Spot ne s'adresse pas aux enfants de moins de 12 ans. Entre 12 et 15 ans, l'utilisation de Spot nécessite l'accord d'un parent ou du titulaire de l'autorité parentale, comme le prévoit la loi française. Si vous pensez qu'un enfant de moins de 12 ans a créé un compte, écrivez-nous à ${mail('Spot - compte d’un enfant')} : nous le supprimerons.</p>

<h2>Modifications</h2>
<p>Nous mettrons cette page à jour si l'application change. La date en haut de page indique la dernière version.</p>

<hr id="en">

<h1>Spot Privacy Policy</h1>
<p class="updated">Last updated: ${UPDATED_EN}</p>

<p>Spot is a fishing app for finding and sharing fishing spots, checking the weather and selling gear between anglers. This page explains what data the app uses, why, and how to delete it.</p>

<h2>Who is responsible for your data?</h2>
<p>Anouar Gasmi, developer of the Spot app. Contact: ${mail('Spot - personal data')}.</p>

<h2>Data we process</h2>
<ul>
  <li><strong>Account</strong>: when you sign in with Google, Facebook or Apple, we receive an account identifier, your email address, your name and your profile photo. We never receive your password.</li>
  <li><strong>Spots</strong>: name, GPS position, description, photos, species and baits, “Are they biting?” votes, and visibility (private or public).</li>
  <li><strong>Messages and reactions</strong> posted on spots.</li>
  <li><strong>Catches</strong>: your catches and their photos stay on your phone; they are not sent to our servers.</li>
  <li><strong>Market</strong>: your listings (description, price, photos) and messages between buyers and sellers.</li>
  <li><strong>Moderation</strong>: users you block and reports you send.</li>
  <li><strong>Settings</strong>: language, notifications, default visibility of your spots.</li>
</ul>

<h2>Your location</h2>
<p>Spot uses your phone's location only while the app is open, to center the map and show the weather around you. Your live location is not stored on our servers: only the position of a spot you choose to save is kept. The exact position of a private spot is visible only to you.</p>

<h2>Photos and camera</h2>
<p>Species and bait recognition runs on your phone: the analysed photo is not sent anywhere. Photos you add to a spot, message or listing are stored on our servers and shown through temporary links.</p>

<h2>What other users can see</h2>
<p>Your public spots, messages and listings are visible to other users, with your name and profile photo. Your private spots, catches and settings are visible only to you.</p>

<h2>Why we use this data</h2>
<ul>
  <li>To run the app: your account, spots, map, weather, messages and Market.</li>
  <li>To keep the community safe: handling reports, blocks and abuse.</li>
</ul>
<p>Spot shows no ads, uses no analytics or advertising trackers, and sells no data.</p>

<h2>Services we use</h2>
<ul>
  <li><strong>Supabase</strong>: hosting of the database, accounts and photos.</li>
  <li><strong>Google, Facebook, Apple</strong>: sign-in.</li>
  <li><strong>Cloudflare</strong>: server that estimates fish activity. It receives the spot position rounded to about 10 m, the weather, the species and anglers' votes, but no account data. Your IP address is used only to limit the number of analyses per day.</li>
  <li><strong>Open-Meteo</strong>: weather forecasts. It receives the coordinates of the requested place.</li>
  <li><strong>OpenFreeMap</strong>: map tiles. Like any web server, it receives your IP address and the map area displayed.</li>
</ul>
<p>Some of these services may process data outside the European Union, under the safeguards provided by the GDPR (standard contractual clauses).</p>

<h2>Retention</h2>
<p>Your data is kept as long as your account exists. When you delete your account, it is erased as described on the <a href="/suppression-compte#en">Delete your account</a> page.</p>

<h2>Your rights</h2>
<p>You can access, correct, export, object to the processing of, or erase your data by writing to ${mail('Spot - my GDPR rights')}. You can delete your account yourself in the app. You may also lodge a complaint with your data protection authority (in France, the CNIL: <a href="https://www.cnil.fr">www.cnil.fr</a>).</p>

<h2>Children</h2>
<p>Spot is not intended for children under 12. Users aged 12 to 15 need the consent of a parent or legal guardian, as required by French law. If you believe a child under 12 has created an account, email ${mail('Spot - child account')} and we will delete it.</p>

<h2>Changes</h2>
<p>We will update this page if the app changes. The date at the top shows the latest version.</p>`,
);

export const TERMS_HTML = page(
  "Conditions d'utilisation",
  `<h1>Conditions d'utilisation de Spot</h1>
<p class="updated">Dernière mise à jour : ${UPDATED_FR}</p>
<p class="lang"><a href="#en">English version below</a></p>

<p>En utilisant Spot, vous acceptez ces conditions. Si vous ne les acceptez pas, n'utilisez pas l'application.</p>

<h2>Votre compte</h2>
<p>Vous vous connectez avec un compte Google, Facebook ou Apple. Vous êtes responsable de ce qui est publié depuis votre compte. Vous pouvez le supprimer à tout moment dans l'application.</p>

<h2>Ce que vous publiez</h2>
<p>Vous restez propriétaire de vos spots, messages, photos et annonces. En les rendant publics, vous autorisez Spot à les afficher aux autres utilisateurs dans l'application. Il est interdit de publier :</p>
<ul>
  <li>des contenus illégaux, haineux, violents, harcelants, à caractère sexuel ou trompeurs ;</li>
  <li>des photos ou informations sur d'autres personnes sans leur accord ;</li>
  <li>des spots situés dans des zones où la pêche est interdite, ou dont l'accès est illégal (propriété privée sans autorisation, réserves) ;</li>
  <li>des publicités, du spam ou des liens frauduleux ;</li>
  <li>des contenus qui ne vous appartiennent pas.</li>
</ul>

<h2>Market</h2>
<p>Le Market permet aux pêcheurs de vendre du matériel de pêche entre particuliers. Spot n'est pas partie aux ventes : le prix, le paiement, la livraison et la conformité de l'objet se règlent directement entre l'acheteur et le vendeur. Il est interdit de vendre des objets illégaux, dangereux, contrefaits, ou des animaux vivants.</p>

<h2>Signalements et modération</h2>
<p>Vous pouvez signaler un spot, un message ou une annonce, et bloquer un utilisateur. Nous examinons les signalements et pouvons retirer un contenu ou suspendre un compte qui ne respecte pas ces règles, sans préavis en cas d'abus grave.</p>

<h2>Informations fournies par l'application</h2>
<p>La météo, l'indice de pêche et l'activité des poissons sont des estimations indicatives. Vérifiez toujours les conditions sur place et respectez la réglementation de la pêche (cartes, tailles, périodes, zones). Vous pêchez sous votre propre responsabilité.</p>

<h2>Disponibilité</h2>
<p>Spot est fourni gratuitement, tel quel. Nous faisons de notre mieux pour qu'il fonctionne, sans pouvoir garantir une disponibilité permanente.</p>

<h2>Données personnelles</h2>
<p>Voir la <a href="/confidentialite">politique de confidentialité</a>.</p>

<h2>Contact</h2>
<p>${mail('Spot - conditions d’utilisation')}</p>

<hr id="en">

<h1>Spot Terms of Use</h1>
<p class="updated">Last updated: ${UPDATED_EN}</p>

<p>By using Spot, you agree to these terms. If you do not agree, do not use the app.</p>

<h2>Your account</h2>
<p>You sign in with a Google, Facebook or Apple account. You are responsible for what is posted from your account. You can delete it at any time in the app.</p>

<h2>What you post</h2>
<p>You keep ownership of your spots, messages, photos and listings. By making them public, you allow Spot to show them to other users in the app. You must not post:</p>
<ul>
  <li>illegal, hateful, violent, harassing, sexual or misleading content;</li>
  <li>photos or information about other people without their consent;</li>
  <li>spots in areas where fishing is prohibited or access is illegal (private property without permission, reserves);</li>
  <li>advertising, spam or fraudulent links;</li>
  <li>content that does not belong to you.</li>
</ul>

<h2>Market</h2>
<p>The Market lets anglers sell fishing gear to each other. Spot is not a party to the sales: price, payment, delivery and the condition of the item are settled directly between buyer and seller. Selling illegal, dangerous or counterfeit items, or live animals, is not allowed.</p>

<h2>Reports and moderation</h2>
<p>You can report a spot, message or listing, and block a user. We review reports and may remove content or suspend an account that breaks these rules, without notice in case of serious abuse.</p>

<h2>Information shown in the app</h2>
<p>Weather, the fishing index and fish activity are estimates for guidance only. Always check conditions on site and follow fishing regulations (licences, sizes, seasons, areas). You fish at your own risk.</p>

<h2>Availability</h2>
<p>Spot is provided free of charge, as is. We do our best to keep it running but cannot guarantee permanent availability.</p>

<h2>Personal data</h2>
<p>See the <a href="/confidentialite#en">privacy policy</a>.</p>

<h2>Contact</h2>
<p>${mail('Spot - terms of use')}</p>`,
);

export const DELETION_HTML = page(
  'Supprimer son compte',
  `<h1>Supprimer votre compte Spot</h1>
<p class="updated">Application Spot, développée par Anouar Gasmi · Dernière mise à jour : ${UPDATED_FR}</p>
<p class="lang"><a href="#en">English version below</a></p>

<h2>Dans l'application (immédiat)</h2>
<div class="box">
<ol>
  <li>Ouvrez Spot et connectez-vous.</li>
  <li>Ouvrez le menu, puis <strong>Compte et confidentialité</strong>.</li>
  <li>Touchez <strong>Supprimer mon compte</strong> en bas de l'écran.</li>
  <li>Choisissez ce que deviennent vos spots publics et vos messages, cochez la case de confirmation, puis touchez <strong>Supprimer définitivement</strong>.</li>
</ol>
</div>

<h2>Sans l'application</h2>
<p>Écrivez à ${mail('Spot - suppression de mon compte')} depuis l'adresse e-mail de votre compte Google, Facebook ou Apple, en indiquant le nom affiché sur votre profil Spot. Nous supprimons le compte dans un délai de 30 jours et vous le confirmons par e-mail.</p>

<h2>Ce qui est supprimé</h2>
<ul>
  <li>Votre profil (nom, photo) et vos comptes de connexion ;</li>
  <li>vos spots privés ;</li>
  <li>vos prises et leurs photos, effacées de votre téléphone ;</li>
  <li>vos votes « Ça mord ? » et vos réactions ;</li>
  <li>vos annonces du Market, leurs photos et vos messages du Market ;</li>
  <li>vos réglages et votre liste d'utilisateurs bloqués.</li>
</ul>

<h2>Vos spots publics et vos messages</h2>
<p>Au moment de la suppression, vous choisissez :</p>
<ul>
  <li><strong>Tout supprimer</strong> : ils disparaissent pour tout le monde ;</li>
  <li><strong>Garder de façon anonyme</strong> : ils restent visibles, sans votre nom ni votre photo, et ne sont plus liés à vous.</li>
</ul>

<h2>Ce qui peut être conservé</h2>
<p>Les signalements que vous avez envoyés sont conservés sans lien avec votre compte, pour la sécurité de la communauté. Les copies de sauvegarde techniques de nos serveurs sont effacées automatiquement au fil de leur rotation.</p>

<h2>Supprimer seulement certaines données</h2>
<p>Vous pouvez supprimer vous-même un spot, un message ou une annonce dans l'application, sans supprimer votre compte, ou nous écrire à ${mail('Spot - suppression de données')}.</p>

<hr id="en">

<h1>Delete your Spot account</h1>
<p class="updated">Spot app, developed by Anouar Gasmi · Last updated: ${UPDATED_EN}</p>

<h2>In the app (immediate)</h2>
<div class="box">
<ol>
  <li>Open Spot and sign in.</li>
  <li>Open the menu, then <strong>Account and privacy</strong>.</li>
  <li>Tap <strong>Delete my account</strong> at the bottom of the screen.</li>
  <li>Choose what happens to your public spots and messages, tick the confirmation box, then tap <strong>Delete permanently</strong>.</li>
</ol>
</div>

<h2>Without the app</h2>
<p>Email ${mail('Spot - delete my account')} from the email address of your Google, Facebook or Apple account, giving the name shown on your Spot profile. We delete the account within 30 days and confirm by email.</p>

<h2>What is deleted</h2>
<ul>
  <li>Your profile (name, photo) and sign-in accounts;</li>
  <li>your private spots;</li>
  <li>your catches and their photos, erased from your phone;</li>
  <li>your “Are they biting?” votes and reactions;</li>
  <li>your Market listings, their photos and your Market messages;</li>
  <li>your settings and your list of blocked users.</li>
</ul>

<h2>Your public spots and messages</h2>
<p>When deleting, you choose:</p>
<ul>
  <li><strong>Delete everything</strong>: they disappear for everyone;</li>
  <li><strong>Keep them anonymously</strong>: they stay visible, without your name or photo, and are no longer linked to you.</li>
</ul>

<h2>What may be kept</h2>
<p>Reports you sent are kept without any link to your account, for community safety. Technical backups of our servers are erased automatically as they rotate.</p>

<h2>Delete only some data</h2>
<p>You can delete a spot, message or listing yourself in the app without deleting your account, or email ${mail('Spot - delete some data')}.</p>`,
);

const LEGAL_PAGES: Record<string, string> = {
  '/confidentialite': PRIVACY_HTML,
  '/privacy': PRIVACY_HTML,
  '/conditions': TERMS_HTML,
  '/terms': TERMS_HTML,
  '/suppression-compte': DELETION_HTML,
  '/delete-account': DELETION_HTML,
};

/** La page légale demandée (GET ou HEAD), ou null si l'adresse n'en est pas une. */
export function legalPageResponse(method: string, pathname: string): Response | null {
  const html = LEGAL_PAGES[pathname.replace(/\/+$/, '') || '/'];
  if (!html || (method !== 'GET' && method !== 'HEAD')) return null;
  return new Response(method === 'HEAD' ? null : html, {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=3600' },
  });
}

# Agents IA de Spot : activité des poissons et reconnaissance photo

Petit serveur (Cloudflare Workers) qui fait travailler une IA pour l'app Spot.

**Version gratuite (réglage par défaut)** : l'analyse est faite par un modèle open source hébergé par Cloudflare (Workers AI, `@cf/google/gemma-4-26b-a4b-it`). L'offre gratuite donne 10 000 « neurons » par jour, soit environ 170 analyses. Au-delà, le serveur répond 503 et l'app utilise son estimation locale : **rien n'est facturé**. Claude reste possible pour une future version payante (`PROVIDER = "anthropic"`).

Il a deux routes :

| Route | Rôle |
|---|---|
| `POST /forecast` | À partir des conditions d'un spot : l'activité des poissons heure par heure et l'indice de pêche du jour. |
| `POST /recognize` | L'espèce de poisson visible sur une photo, choisie uniquement dans le catalogue de l'app. |

```
App Spot ──POST /forecast──►  ce serveur  ──►  Workers AI (gratuit)   ou   API Claude (payant, option)
         ──POST /recognize─►  (Claude uniquement ; l'app reconnaît les espèces sur le téléphone)
```

## Pourquoi un serveur ?
La clé de l'API Claude permet de dépenser de l'argent sur votre compte. Placée dans l'app, elle pourrait être extraite du téléphone par n'importe qui. Elle reste donc ici, comme **secret** du serveur.

## Mettre en ligne (une seule fois)
Il vous faut seulement un compte **Cloudflare** (gratuit, sans carte bancaire). Le plus simple : lancer `scripts\deployer-serveur-ia.cmd`, qui fait les étapes ci-dessous.

Dans un terminal, depuis `D:\Workspaces\spot\server\fish-activity-agent` :

```bash
npm install          # installe wrangler (l'outil Cloudflare)
npx wrangler login   # ouvre le navigateur pour vous connecter à Cloudflare
npx wrangler deploy  # met le serveur en ligne et affiche son adresse
```

Restez sur l'offre **gratuite** de Cloudflare Workers : c'est elle qui bloque au lieu de facturer quand le quota du jour est atteint.

Plus tard, pour passer à Claude (payant) : `PROVIDER = "anthropic"` dans `wrangler.toml`, puis `npx wrangler secret put ANTHROPIC_API_KEY` (la clé n'est jamais écrite dans le code).

Puis, à la racine de l'app, créez un fichier **`.env.local`** (déjà ignoré par Git) :

```
EXPO_PUBLIC_SPOT_AI_URL=https://spot-fish-agent.<votre-compte>.workers.dev
```

Relancez l'app : l'écran Météo du spot affiche alors « Analyse IA · gemma-4-26b-a4b-it ». Sans cette adresse, ou si le serveur ne répond pas, l'app utilise son **algorithme local** et l'indique.

Pour tester sur votre machine avant de déployer : `npm run dev` (`wrangler dev`).

## Réglages (`wrangler.toml`)

| Réglage | Rôle | Par défaut |
|---|---|---|
| `PROVIDER` | `workers-ai` (gratuit) ou `anthropic` (Claude, payant). | `workers-ai` |
| `WORKERS_AI_MODEL` | Modèle gratuit de Cloudflare pour `/forecast`. | `@cf/google/gemma-4-26b-a4b-it` |
| `MODEL` | Modèle Claude pour `/forecast` avec `PROVIDER = "anthropic"` (et `/recognize`). | `claude-haiku-5-5` |
| `RECOGNITION_MODEL` | Optionnel : un autre modèle pour la reconnaissance photo, par exemple `claude-sonnet-5-5`, moins cher. | la valeur de `MODEL` |
| `ANTHROPIC_API_KEY` | Secret, jamais dans le fichier : `npx wrangler secret put ANTHROPIC_API_KEY`. | (aucun) |

## `/forecast` : l'activité des poissons
- **Entrées** : coordonnées GPS du spot (arrondies à environ 10 m), météo heure par heure (1 à 48 heures : température, pression, vent, ciel), lever et coucher du soleil, phase de lune, espèces du spot, avis des pêcheurs (« ça mord ? » et « indice fiable ? »). Aucune donnée personnelle.
- **Raisonnement** (voir `SYSTEM_PROMPT` dans `src/agent.ts`) : saison et milieu déduits du GPS, lumière (aube, crépuscule), pression, vent, température, lune, comportement des espèces. Les avis des pêcheurs servent d'observation de terrain : beaucoup d'avis « pas fiable » font baisser sa confiance.
- **Sortie** : un JSON imposé par un schéma (*structured outputs*) : indice de 1 à 5, une phrase, 3 raisons, un score de 0 à 100 par heure, le meilleur créneau et un niveau de confiance. Le serveur revérifie tout, puis l'app aussi.
- **Cache** : 30 minutes, partagé entre tous les pêcheurs du même spot (à environ 100 m près), tant que la météo, les espèces et les avis n'ont pas changé.

## `/recognize` : la reconnaissance photo
> **N'est plus utilisé par l'app depuis le Sprint 7** : la reconnaissance se fait sur le téléphone, gratuitement et sans réseau (voir `docs/SPRINT-7.md`). L'endpoint reste disponible ; il peut être retiré.

- **Entrée** : `{ mediaType, data (photo en base64, 5 Mo max), catalog: [{ id, name, latinName? }] }` (espèces uniquement, 40 au plus).
- **Sortie** : `{ recognized, candidates: [{ id, confidence }] (3 au plus), note, model }`.
- Les identifiants possibles sont imposés par le schéma JSON (liste `enum` construite à partir du catalogue reçu) : Claude ne peut pas inventer d'espèce. Il peut répondre `recognized: false` (photo floue, poisson absent du catalogue), avec la raison dans `note`.
- **Cache** : une même photo renvoyée est servie depuis le cache pendant 24 h, sans repayer.

## Coûts (ordre de grandeur)
- **Version gratuite (Workers AI)** : 0 €. Environ 60 « neurons » par analyse, donc environ 170 analyses par jour avec les 10 000 neurons gratuits ; le cache partagé par spot en fait servir davantage.
- **Avec Claude (option payante)** : avec `claude-haiku-5-5`, environ 0,001 $ par analyse, soit une trentaine de dollars par mois pour 30 000 analyses. Les modèles plus gros coûtent beaucoup plus (`claude-fable-5-2` : environ 0,08 $ par analyse).

Trois protections limitent la facture :
- **la limite gratuite de l'app** : 5 analyses et 5 reconnaissances par jour et par téléphone (`FREE_DAILY_LIMITS`). Elle est comptée sur le téléphone : réinstaller l'app la remet à zéro ;
- **le cache de l'app** : une analyse IA est réutilisée pendant 30 minutes ;
- **les caches du serveur** : 30 minutes pour `/forecast`, 24 h pour `/recognize`.

Avec Claude, gardez `claude-haiku-5-5` : il suffit pour cette tâche et coûte bien moins que les autres modèles.

## Sécurité : à prévoir avant une vraie mise en ligne publique
- L'en-tête `x-spot-client` filtre les appels au hasard, mais **ce n'est pas une authentification**. Quand la vraie connexion Facebook / Apple existera, le serveur devra vérifier le jeton de l'utilisateur, et pourra alors compter la limite gratuite lui-même.
- Ajoutez une **règle de limitation de débit** (Rate limiting) dans le tableau de bord Cloudflare, par exemple 30 requêtes par minute et par adresse IP.
- Fixez un **plafond de dépenses** sur votre compte Claude Platform.

## Réponses d'erreur

| Code | Cause |
|---|---|
| 403 | En-tête `x-spot-client` absent ou inconnu. |
| 404 / 405 | Autre route que `/forecast` ou `/recognize`, ou autre méthode que `POST`. |
| 400 | Requête invalide (champ manquant ou hors bornes). |
| 413 | Requête ou photo trop lourde. |
| 500 | Clé d'API absente : le secret n'a pas été posé. |
| 502 | L'API Claude a répondu une erreur, ou sa réponse a été refusée par la vérification. |

Dans tous ces cas, l'app se replie sur l'algorithme local, ou affiche « Reconnaissance indisponible ».

## Tests
`src/__tests__/agent.test.ts` (validation, consigne, schéma, lecture de la réponse, clé de cache) et `src/__tests__/recognize.test.ts` (validation, schéma limité au catalogue, consignes, lecture de la réponse) tournent avec le reste du projet :

```bash
npx jest                                        # à la racine du projet
npx tsc --noEmit -p server/fish-activity-agent  # types du serveur
```

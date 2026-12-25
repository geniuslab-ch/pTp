# Pass the Plate (pTp)

Un inconnu offre un repas. Une association choisit pour qui. Uber Eats le livre.
*A stranger gives a meal. A charity chooses who it's for. Uber Eats delivers it.*

Site statique bilingue, avec une seule fonction serveur pour les dons (`api/don.js`). Aucune dépendance, aucune étape de build.

| Page | Français | English |
|---|---|---|
| Accueil | `/` | `/en` |
| Uber | `/uber` | `/en/uber` |
| Caritas | `/caritas` | `/en/caritas` |
| Le pilote | `/pilote` | `/en/pilot` |
| Dons | `/dons` | `/en/donate` |
| Merci (après paiement) | `/merci` | `/en/thank-you` |

Le logo est dans `logo/` (SVG et PNG).

Les propositions en PDF pour Uber et Caritas sont dans `pdf/`, en français et en anglais.

## Mettre en ligne sur Vercel

1. Importer ce dépôt. Framework : **Other**. Laisser vides la commande de build et le dossier de sortie.
2. Déployer.
3. Une fois l'adresse connue, mettre l'adresse complète dans la balise `og:image` de chaque page.

## Activer les dons

Dans Vercel, **Settings > Environment Variables** :

| Variable | Valeur |
|---|---|
| `STRIPE_SECRET_KEY` | Clé secrète Stripe. Commencer par la clé de test (`sk_test_…`) |
| `DONATION_HOLDER` | Nom de l'organisation qui reçoit l'argent, affiché aux donateurs |

Redéployer après chaque changement de variable.

- Sans clé : la page indique que les dons ouvriront bientôt.
- Clé de test : la page fonctionne et affiche « Mode test ». Carte d'essai Stripe : 4242 4242 4242 4242.
- Clé réelle : les dons n'ouvrent que si `DONATION_HOLDER` est rempli.

**Ne jamais mettre une clé Stripe dans ce dépôt : il peut être public.**

TWINT s'active dans Stripe, sous Settings > Payment methods. Le mot du donateur apparaît dans les métadonnées de chaque paiement (`note`).

## À savoir

Proposition indépendante. Ni Uber ni Caritas ne l'ont approuvée à ce jour.
Calendrier visé : campagne le 4 janvier 2027, premiers repas à Lausanne le 4 février, puis une ville par mois.
Police Nunito sous licence SIL OFL (`fonts/`).

Contact : contact@geniuslab.ch

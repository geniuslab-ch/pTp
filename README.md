# Pass the Plate (pTp)

Un inconnu offre un repas. Une association choisit pour qui. Uber Eats le livre.
*A stranger gives a meal. A charity chooses who it's for. Uber Eats delivers it.*

Site statique bilingue, sans dépendance ni étape de build.

| Page | Fichier |
|---|---|
| Français | `index.html` |
| English | `en/index.html` |

| Proposition | Français | English |
|---|---|---|
| Uber | `pdf/pass-the-plate-uber-fr.pdf` | `pdf/pass-the-plate-uber-en.pdf` |
| Caritas | `pdf/pass-the-plate-caritas-fr.pdf` | `pdf/pass-the-plate-caritas-en.pdf` |

## Mettre en ligne sur Vercel

1. Importer ce dépôt dans Vercel.
2. Framework : **Other**. Laisser vides la commande de build et le dossier de sortie.
3. Déployer.
4. Une fois l'adresse connue, mettre l'adresse complète dans la balise `og:image` des deux pages, pour l'aperçu sur les réseaux sociaux.

## Voir en local

    python3 -m http.server 8000

## Calendrier visé

Lancement de la campagne le 4 janvier 2027. Ouvertures : Lausanne le 4 février, Fribourg le 4 mars, Genève le 4 avril, Neuchâtel le 4 mai, Sion le 4 juin, Delémont le 4 juillet. Chaque ville a un mois de préparation. Ces dates dépendent de l'accord de chaque Caritas et de la couverture d'Uber Eats.

## À savoir

Proposition indépendante. Ni Uber ni Caritas ne l'ont approuvée à ce jour. Le site ne collecte pas de dons.
Police Nunito sous licence SIL OFL (`fonts/`).

Contact : contact@geniuslab.ch

# ÉPUC Nkoabang

Site de l'assemblée de Nkoabang (Yaoundé) de l'Église Pentecôtiste Unie du Cameroun, en français et en anglais.
Une administration en français permet de publier les annonces, les événements, les prédications, les départements et les témoignages.

## Installer le site sur son ordinateur

Il faut Node.js 18 ou plus récent.

```bash
git clone https://github.com/BalaAndegue/EPUCBITOTOL.git
cd EPUCBITOTOL
cp .env.example .env
npm install
npm run db:push   # crée la base SQLite prisma/dev.db
npm run seed      # facultatif : quelques contenus d'exemple
npm run dev
```

- Site : http://localhost:3000
- Administration : http://localhost:3000/fr/admin (en local, sans autre réglage : `admin` / `epuc2026`)

Pour la mise en ligne, voir [README_DEPLOY.md](README_DEPLOY.md).

## Où modifier quoi

| Pour changer | Fichier |
|---|---|
| Les téléphones, emails, adresse, réseaux sociaux, carte | `lib/site-config.ts` |
| Les horaires de la semaine | `lib/schedule.ts`, et la partie `Schedule` de `messages/fr.json` et `messages/en.json` |
| Les textes des pages | `messages/fr.json` et `messages/en.json` (mêmes clés dans les deux fichiers) |
| Les versets du jour | `lib/verses.ts` |
| Les photos | `public/site/photos`, déclarées dans `lib/site-images.ts` |
| Les couleurs | le début de `app/globals.css` |
| Le paiement des dons par MTN et Orange | les variables `FAPSHI_*`, voir `README_DEPLOY.md` ; le code est dans `lib/payments.ts` |

Les annonces, événements, prédications, départements et témoignages se gèrent dans l'administration, sans toucher au code.

## Organisation du code

```
app/[locale]/(site)    pages publiques
app/[locale]/admin     connexion et administration
app/actions            actions appelées par les formulaires
app/api                contact, verset, images, envoi et désabonnement des emails
components             composants du site ; components/admin pour l'administration
lib                    lecture de la base, validation, dates, emails, réglages
messages               textes français et anglais
prisma                 schémas de la base : SQLite en local, PostgreSQL en ligne
public                 images, icônes, documents à télécharger, mode hors connexion
```

Next.js 13 (App Router), TypeScript, Tailwind CSS, Prisma, next-intl.

## Couleurs

Fond blanc, violet pour les boutons, les liens et les bandeaux, noir pour les textes, la barre du haut et le pied de page.
L'or reste discret : filets, repères et références bibliques. Sur fond blanc, un texte doré utilise `--gold-ink`, plus foncé, pour rester lisible.

## Vérifier avant de publier

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Auteur

Bala Andegue François Lionnel

# ÉPUC Nkoabang

Site de l'assemblée de Nkoabang (Yaoundé) de l'Église Pentecôtiste Unie du Cameroun, en français et en anglais.
Une administration en français permet de publier les activités en images, les leçons de l'école du dimanche, les annonces,
les événements, les prédications, les départements et les témoignages, avec leurs photos, vidéos, enregistrements et documents.

## Installer le site sur son ordinateur

Il faut Node.js 20.19 ou plus récent, et un accès au projet Neon qui héberge la base de données.

```bash
git clone https://github.com/BalaAndegue/EPUCBITOTOL.git
cd EPUCBITOTOL
cp .env.example .env
npm install
npm i -g neon@latest
neon login
neon link         # choisissez le projet du site : l'accès à la base et aux fichiers est écrit dans .env
```

Renseignez ensuite `ADMIN_USERNAME`, `ADMIN_PASSWORD` et `JWT_SECRET` dans `.env`, puis lancez `npm run dev`.

- Site : http://localhost:3000
- Administration : http://localhost:3000/fr/admin

Votre ordinateur utilise alors la même base et les mêmes fichiers que le site en ligne : une annonce publiée ici paraît aussi là-bas.
Pour essayer sans risque, travaillez sur une copie, puis revenez à la vraie base :

```bash
neon checkout dev --create   # crée la copie et la branche au site local
npm run seed                 # facultatif : quelques contenus d'exemple, refusés sur la vraie base
neon checkout production     # revient à la base du site
```

Relancez `npm run dev` après chaque changement.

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

Tout le reste se gère dans l'administration, sans toucher au code : contenus, fichiers, compte d'envoi des emails, identifiant et mot de passe.

## Organisation du code

```
app/[locale]/(site)    pages publiques
app/[locale]/admin     connexion et administration
app/actions            actions appelées par les formulaires
app/api                contact, verset, envoi de fichiers, envoi et désabonnement des emails
app/fichiers           photos, vidéos et documents montrés aux visiteurs
components             composants du site ; components/admin pour l'administration
lib                    lecture de la base, stockage des fichiers, validation, dates, emails, réglages
messages               textes français et anglais
prisma                 tables de la base
neon.ts                services utilisés chez Neon, dont l'espace « uploads » des fichiers
public                 images, icônes, documents à télécharger, mode hors connexion
```

Next.js 13 (App Router), TypeScript, Tailwind CSS, Prisma, next-intl.

## Couleurs

Fond blanc cassé, violet pour les boutons, les liens et les bandeaux, noir pour les textes, la barre du haut et le pied de page.
L'or reste discret : filets, repères et références bibliques. Sur fond clair, un texte doré utilise `--gold-ink`, plus foncé, pour rester lisible.

## Vérifier avant de publier

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Auteur

Bala Andegue François Lionnel

# Mettre le site en ligne sur Vercel

## 1. Préparer la base de données

Le site enregistre ses contenus dans une base PostgreSQL hébergée par Neon (https://neon.com). Une fois le projet relié sur votre ordinateur (voir [README.md](README.md)), cette commande crée les tables, ou les met à jour après une modification de `prisma/schema.prisma` :

```bash
npm run db:push
```

`npm run seed` sert aux essais et refuse la base du site en ligne.

## 2. Régler les variables

Dans Vercel : Project Settings, puis Environment Variables.

### Obligatoires

| Variable | Valeur |
|---|---|
| `DATABASE_URL` | l'adresse de la base, celle qui contient `-pooler` : elle est dans votre fichier `.env` |
| `JWT_SECRET` | une longue suite aléatoire : `openssl rand -base64 32` |
| `ADMIN_USERNAME` | l'identifiant de l'administration |
| `ADMIN_PASSWORD` | un mot de passe long, que vous n'utilisez nulle part ailleurs |
| `NEXT_PUBLIC_SITE_URL` | l'adresse publique du site, par exemple `https://epucbitotol-sfv2.vercel.app` |

Sans `ADMIN_USERNAME`, `ADMIN_PASSWORD` et `JWT_SECRET`, la connexion à l'administration est refusée.

L'identifiant et le mot de passe se changent ensuite dans l'administration (Réglages). Ceux de Vercel ne servent alors plus.
En cas d'oubli, ouvrez la table `Setting` dans la console de Neon et supprimez la ligne `admin` : ceux de Vercel fonctionnent de nouveau.

Ne changez pas `JWT_SECRET` sans raison : il protège aussi les réglages enregistrés dans l'administration, qu'il faudrait alors ressaisir.

### Photos, vidéos et documents

Les fichiers sont rangés chez Neon, dans l'espace `uploads`, à côté de la base. La commande `neon link` écrit les valeurs dans votre fichier `.env`, sous d'autres noms :

| Variable sur Vercel | Ligne à recopier depuis `.env` |
|---|---|
| `STORAGE_ENDPOINT` | `AWS_ENDPOINT_URL_S3` |
| `STORAGE_KEY_ID` | `AWS_ACCESS_KEY_ID` |
| `STORAGE_SECRET` | `AWS_SECRET_ACCESS_KEY` |
| `STORAGE_REGION` | `AWS_REGION` |

Vercel réserve certains noms commençant par `AWS_`, d'où ce changement. Sans ces variables, le site s'affiche mais aucun fichier ne peut être ajouté.

### Emails : formulaire de contact et verset du jour

Le plus simple est de les régler dans l'administration : « Réglages », puis « Emails ». Les étapes pour Gmail y sont expliquées, et un email d'essai part aussitôt. Aucune variable n'est alors nécessaire.

Les variables suivantes ne servent que si rien n'est réglé dans l'administration :

| Variable | Valeur |
|---|---|
| `SMTP_USER` | l'adresse Gmail qui envoie |
| `SMTP_PASS` | un mot de passe d'application Gmail (https://myaccount.google.com/apppasswords) |
| `CONTACT_TO` | l'adresse qui reçoit les messages du site ; à défaut, `SMTP_USER` |
| `SMTP_FROM` | facultatif, le nom affiché : `"ÉPUC Nkoabang" <adresse@gmail.com>` |
| `SMTP_HOST`, `SMTP_PORT` | seulement si vous n'utilisez pas Gmail |

Sans compte d'envoi, les messages des visiteurs arrivent quand même dans l'administration, sous « Messages reçus ».

### Dons par MTN et Orange

Les dons passent par Fapshi (https://fapshi.com), une entreprise camerounaise. Le donateur choisit un montant sur le site, puis paie sur la page de Fapshi. Fapshi retient 3 % sur chaque don reçu.

1. Ouvrez un compte sur https://dashboard.fapshi.com et demandez son activation. Il faut une pièce d'identité camerounaise, une adresse précise et le nom de la structure. Comptez environ 48 heures.
2. Dans le tableau de bord de Fapshi : « Developers », puis « New Service ». Choisissez un service qui encaisse (collection).
3. Ouvrez le service et copiez « apiuser » et « apikey » de la partie « API ». La clé ne s'affiche qu'une fois : gardez-la en lieu sûr.
4. N'ajoutez aucune adresse IP autorisée dans Fapshi. Celles de Vercel changent, et les paiements seraient refusés.
5. Réglez les variables ci-dessous sur Vercel, puis redéployez.
6. Faites un don de 100 FCFA depuis `/fr/donate` et vérifiez qu'il apparaît dans le compte Fapshi.

| Variable | Valeur |
|---|---|
| `FAPSHI_API_USER` | la valeur « apiuser » du service |
| `FAPSHI_API_KEY` | la valeur « apikey » du service |
| `FAPSHI_URL` | seulement pour un essai sans argent réel : `https://sandbox.fapshi.com`, avec les clés de la partie « Sandbox » |

En mode essai, le numéro MTN 670000000 et le numéro Orange 690000000 réussissent ; 670000001 et 690000001 échouent.

Sans clés, la page « Faire un don » invite à demander les coordonnées à l'église par WhatsApp ou par téléphone.

### Facultatives

| Variable | Valeur |
|---|---|
| `NEXT_PUBLIC_WHATSAPP_GROUP_LINK` | un autre lien d'invitation au groupe WhatsApp |
| `NEWSLETTER_SECRET` | pour envoyer le verset depuis une tâche planifiée, voir plus bas |

**Après chaque changement de variable, redéployez** : Deployments, puis Redeploy.

## 3. Déployer

Un envoi sur la branche `main` de GitHub déclenche la mise en ligne.

## 4. Vérifier

1. Ouvrez `/fr/admin` : le tableau de bord indique ce qui est en place et ce qui reste à régler.
2. Publiez une activité avec une photo et une courte vidéo, regardez-la sur `/fr/activities`, puis supprimez-la.
3. Envoyez-vous un message depuis `/fr/contact`.
4. Si les dons sont branchés, faites un don de 100 FCFA depuis `/fr/donate`.

## Envoyer le verset du jour

Depuis l'administration : « Verset par email », puis « Envoyer le verset ».

Pour un envoi automatique, une tâche planifiée peut appeler :

```bash
curl -X POST https://votre-site/api/newsletter -H "Authorization: Bearer $NEWSLETTER_SECRET"
```

La réponse contient `next` s'il reste des abonnés. Rappelez alors l'adresse avec `-d '{"after":"valeur de next"}'`.

## Fichiers

Le navigateur prépare chaque fichier avant l'envoi : les photos sont réduites et leur position GPS est effacée, les vidéos trop lourdes sont allégées. Le fichier part ensuite directement chez Neon.

| Type | Formats | Poids maximal après préparation |
|---|---|---|
| Photos | JPG, PNG, WebP, HEIC selon le navigateur | 5 Mo |
| Vidéos | MP4, MOV, WebM | 50 Mo, environ cinq minutes |
| Enregistrements | MP3, M4A, OGG | 50 Mo |
| Documents | PDF, Word, PowerPoint, Excel, OpenDocument, texte | 20 Mo |

L'offre gratuite de Neon comprend 5 Go de fichiers et 5 Go de téléchargements par mois. Vercel garde une copie des fichiers de moins de 10 Mo pour ne pas les redemander à Neon. Pour une longue vidéo, mieux vaut la publier sur YouTube et coller son lien.

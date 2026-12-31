# Mettre le site en ligne sur Vercel

## 1. Créer la base de données

Le site a besoin d'une base PostgreSQL. Neon (https://neon.tech) en propose une gratuite.

1. Créez un projet et copiez l'adresse de connexion, de la forme `postgresql://utilisateur:motdepasse@serveur/base?sslmode=require`.
2. Créez les tables depuis votre ordinateur :

```bash
DATABASE_URL="postgresql://..." npx prisma db push --schema=prisma/schema.postgresql.prisma --skip-generate
```

La même commande met les tables à jour après une modification du schéma.
Ne lancez pas `npm run seed` ici : il sert aux essais en local et refuse toute base en ligne.

## 2. Régler les variables

Dans Vercel : Project Settings, puis Environment Variables.

### Obligatoires

| Variable | Valeur |
|---|---|
| `DATABASE_URL` | l'adresse de connexion copiée à l'étape 1 |
| `JWT_SECRET` | une longue suite aléatoire : `openssl rand -base64 32` |
| `ADMIN_USERNAME` | l'identifiant de l'administration |
| `ADMIN_PASSWORD` | un mot de passe long, que vous n'utilisez nulle part ailleurs |
| `NEXT_PUBLIC_SITE_URL` | l'adresse publique du site, par exemple `https://epucbitotol-sfv2.vercel.app` |

Sans `ADMIN_USERNAME`, `ADMIN_PASSWORD` et `JWT_SECRET`, la connexion à l'administration est refusée.

### Emails : formulaire de contact et verset du jour

| Variable | Valeur |
|---|---|
| `SMTP_USER` | l'adresse Gmail qui envoie |
| `SMTP_PASS` | un mot de passe d'application Gmail (https://myaccount.google.com/apppasswords) |
| `CONTACT_TO` | l'adresse qui reçoit les messages du site ; à défaut, `SMTP_USER` |
| `SMTP_FROM` | facultatif, le nom affiché : `"ÉPUC Nkoabang" <adresse@gmail.com>` |
| `SMTP_HOST`, `SMTP_PORT` | seulement si vous n'utilisez pas Gmail |

Sans ces variables, le formulaire propose au visiteur d'envoyer son message par WhatsApp.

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

Un envoi sur la branche `main` de GitHub déclenche la mise en ligne. `vercel.json` remplace le schéma SQLite par le schéma PostgreSQL pendant la construction.

## 4. Vérifier

1. Ouvrez `/fr/admin` : le tableau de bord indique ce qui est en place et ce qui reste à régler.
2. Publiez une annonce, regardez-la sur `/fr/announcements`, puis supprimez-la.
3. Envoyez-vous un message depuis `/fr/contact`.
4. Si les dons sont branchés, faites un don de 100 FCFA depuis `/fr/donate`.

## Envoyer le verset du jour

Depuis l'administration : « Verset par email », puis « Envoyer le verset ».

Pour un envoi automatique, une tâche planifiée peut appeler :

```bash
curl -X POST https://votre-site/api/newsletter -H "Authorization: Bearer $NEWSLETTER_SECRET"
```

La réponse contient `next` s'il reste des abonnés. Rappelez alors l'adresse avec `-d '{"after":"valeur de next"}'`.

## Images

Les images ajoutées dans l'administration sont réduites par le navigateur, puis enregistrées dans la base (2 Mo au plus par image).

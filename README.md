# Prep Concours

Application React + Django de préparation aux concours. Les comptes, inscriptions, contenus, résultats, progressions, échanges, rendez-vous, notifications et abonnements sont persistés dans la base. L’interface affiche un état vide lorsque rien n’a été publié : elle ne remplace jamais une donnée absente par une donnée fictive.

## Démarrage local

Prérequis : Node.js 20+ et Python 3.12+.

```powershell
python -m pip install -r backend/requirements.txt
Copy-Item .env.example .env
python backend/manage.py migrate
python backend/manage.py sync_verified_data
python backend/manage.py populate_platform
npm install
npm run dev
```

L’application est ensuite disponible sur `http://localhost:3000`. Le serveur Node démarre Django, applique les migrations et relaie `/api` automatiquement.

## Premier administrateur

Créez un vrai compte administrateur, sans identifiant prédéfini :

```powershell
python backend/manage.py createsuperuser
```

À sa première connexion dans l’application, tout superutilisateur Django reçoit automatiquement le rôle applicatif `admin`. Cet administrateur peut ensuite créer les comptes enseignants et autres administrateurs depuis l’interface.

## Données vérifiées

La commande `sync_verified_data` retire les anciens enregistrements de démonstration connus et synchronise les fiches ENAM 2026 avec leur source et leurs échéances. Une fiche de concours ajoutée depuis l’administration exige un nom et une URL de source.

## Services externes

- `GEMINI_API_KEY` est facultative. Sans clé, les quiz, synthèses et flashcards utilisent une analyse locale fondée sur le document ; l’orientation et le chatbot interrogent le catalogue local. Les copies libres sont notées avec un barème local explicable (pertinence, structure, développement, clarté) et les oraux sur la transcription (pertinence, clarté, structure). Ces notes sont formatives et peuvent être confirmées ou remplacées par la correction d’un enseignant.
- `PAYMENT_CHECKOUT_URL` doit pointer vers le checkout HTTPS d’un prestataire réel. Sans configuration, toute offre payante est refusée et aucun débit n’est enregistré.
- Les PDF importés sont limités à 8 Mo et 80 pages. `REQUEST_BODY_LIMIT=16mb` et `DATA_UPLOAD_MAX_MEMORY_SIZE=16777216` laissent la marge nécessaire à l’encodage base64 sans accepter de fichiers hors limite.
- En production, définissez `DJANGO_DEBUG=false`, une longue `DJANGO_SECRET_KEY`, les hôtes autorisés et les origines CORS dans `.env`.

## Peuplement pédagogique

`populate_platform` est idempotente : elle synchronise d’abord les fiches officielles puis garantit, pour chaque concours actif, des cours et leçons, quiz, examen blanc, flashcards, entraînement oral, ressources et checkpoints liés. Les sujets pédagogiques sont explicitement distingués des annales officielles. Le mot de passe des comptes d’initialisation est lu depuis `POPULATE_DEFAULT_PASSWORD` dans `.env` et n’est pas conservé dans le code versionné.

Les examens blancs distinguent QCM, dissertation, questions structurées, cas pratique et code. Les structures ENAM reprennent les durées et coefficients des arrêtés MINFOPRA 2026 liés aux fiches. Pour une école dont l’arrêté ne fournit pas une structure commune exploitable, l’interface indique explicitement qu’il s’agit d’une simulation alignée sur les matières publiées.

Le compte étudiant créé est `tekeng@gmail.com`. Les comptes enseignants sont `prof1@gmail.com`, `prof2@gmail.com` et `prof3@gmail.com`. Changez leurs mots de passe avant toute mise en production.

## Vérifications

```powershell
npm run lint
npm run build
python backend/manage.py test api
python backend/manage.py check
```

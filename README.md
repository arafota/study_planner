# Smart Daily Planner : Vers un Compagnon de Productivité Intelligent 🚀

**Smart Daily Planner** est un assistant de planification assisté par algorithme, conçu pour transformer la gestion du temps en une expérience fluide, équilibrée et hautement performante. Initialement axé sur les études, le projet a évolué pour devenir un véritable gestionnaire de vie moderne.

## Fonctionnalités de Pointe ✨

### 🧠 Intelligence & Priorisation
- **Algorithme de Score de Priorité** : Le système analyse automatiquement l'importance des activités en fonction des coefficients (matières), des charges de travail estimées et des échéances imminentes.
- **Auto-Planner (Mode Zap)** : Un algorithme de recherche de créneaux libres capable de réorganiser intelligemment votre journée pour insérer les sessions de travail les plus critiques.

### ⏱️ Concentration & Performance
- **Mode « Focus » (Pomodoro)** : Une minuterie intégrée de 25/5 minutes pour favoriser la concentration profonde. Les sessions réussies sont automatiquement enregistrées dans vos statistiques de productivité.
- **Suivi des Activités** : Gestion granulaire de la journée avec détection automatique des chevauchements temporels.

### 📊 Analyse & Visualisation
- **Tableau de Bord Analytique** : Visualisation des tendances hebdomadaires via des graphiques de performance. 
- **Équilibre de Vie (Life Balance)** : Analyse en temps réel du ratio Travail / Sport / Repos pour prévenir l'épuisement.
- **Assistant Intelligent** : Un module de recommandation personnalisé qui suggère des pauses ou des changements d'activité basés sur votre comportement réel.

### 🔔 Notifications & Rappels
- **Rappels Adaptatifs** : Système de notifications par navigateur pour vous alerter des sessions imminentes et vous aider à respecter votre agenda sans effort.

## Valeur Ajoutée & Conception Professionnelle 🏛️

Ce projet démontre une approche logicielle robuste, alliant :
- **Architecture Moderne** : Next.js 14, React Hooks avancés, API Routes asynchrones.
- **Base de Données Locale** : SQLite (`better-sqlite3`) pour une souveraineté des données et une performance instantanée.
- **UX Premium** : Design "Glassmorphism" épuré, transitions fluides et interface adaptative.
- **Logique Métier Avancée** : Développement d'algorithmes personnalisés pour la planification et la priorisation.

---

## Installation & Configuration Supabase ☁️

Cette version de l'application utilise **Supabase** (Postgres) pour permettre un usage multi-utilisateur et un déploiement sur Vercel.

1.  **Créer un projet Supabase** : Allez sur [supabase.com](https://supabase.com).
2.  **Initialiser la base de données** : Copiez le contenu de `supabase_schema.sql` et exécutez-le dans le **SQL Editor** de votre tableau de bord Supabase.
3.  **Variables d'environnement** : Créez un fichier `.env.local` à la racine et ajoutez vos clés :
    ```env
    NEXT_PUBLIC_SUPABASE_URL=votre_url
    NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_cle_anon
    ```
4.  **Déploiement sur Vercel** : 
    - Poussez votre code sur GitHub.
    - Connectez votre repo à Vercel.
    - Ajoutez les mêmes variables d'environnement dans les paramètres Vercel.

## Installation Locale 📦

1. **Dépendances** : `npm install`
2. **Lancement** : `npm run dev`
3. **Usage** : Ouvrez [http://localhost:3000](http://localhost:3000)

*Un outil conçu pour l'excellence, idéal pour un portfolio technique ou une démonstration académique.*

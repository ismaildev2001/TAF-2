# Maison Dorée

Catalogue de recettes réalisé avec Angular 21. L’application consomme l’API [TheMealDB](https://www.themealdb.com/api.php) avec `HttpClient` et affiche les données reçues.

## Fonctionnalités

- Image, nom, catégorie et pays d’origine de chaque recette
- Recherche par nom, catégorie ou pays
- Filtre par catégorie
- Favoris (conservés jusqu’au rechargement de la page)
- États de chargement, d’erreur avec nouvelle tentative et d’absence de résultats
- Interface en français et responsive

## API

```text
https://www.themealdb.com/api/json/v1/1/search.php?s=
```

La réponse a la forme `{ "meals": [...] }`, avec `meals` à `null` s’il n’y a aucun résultat. Cette requête ne renvoie qu’une partie des recettes de TheMealDB (25 lors des essais). La recherche et le filtre portent sur les recettes reçues. Les recettes sans image sont écartées. Les noms des plats sont ceux de l’API.

## Démarrage

Prérequis : une version de Node.js compatible avec Angular 21, et npm.

```bash
npm install
npm start
```

Ouvrir ensuite [http://localhost:4200](http://localhost:4200).

Pour la version de production : `npm run build` (résultat dans `dist/maison-doree/`).

## Structure

```text
src/
├── app/
│   ├── app.component.ts     # État, filtres et favoris
│   ├── app.component.html   # Affichage
│   ├── app.component.css    # Styles du catalogue
│   └── meal.service.ts      # Interface Meal et appel à l’API
├── index.html
├── main.ts                  # Démarrage et HttpClient
└── styles.css               # Couleurs, polices et styles globaux
```

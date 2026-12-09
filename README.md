# Infrastructures de Sam Notaire — carte web (Leaflet)

20 lieux (écoles, collèges/lycées, santé, pharmacies, petite enfance, police, mosquée), 32 quartiers et la limite de Sam Notaire.

## Structure

    index.html          page (barre latérale + carte)
    css/style.css       mise en page
    js/app.js           logique : marqueurs, popups, filtres, recherche, fonds de carte
    data/points.js      les lieux (champs décrits en tête du fichier)
    data/quartiers.js   polygones des quartiers (GeoJSON)
    data/limite.js      limite de Sam Notaire (GeoJSON)
    data/photos/        une photo par lieu (id.jpg)
    lib/leaflet/        Leaflet 1.9.4 (js + css), en local

## Ouvrir la carte

- Double-clic sur `index.html` : fonctionne, avec le fond « Rues » (Esri) par défaut.
- En local avec un serveur : `python -m http.server 8000` puis http://localhost:8000 — le fond OpenStreetMap est alors utilisé par défaut.

Une connexion internet est nécessaire pour les fonds de carte.

## Modifier les données

- Ajouter un lieu : ajouter un objet dans `data/points.js`. La catégorie `c` doit exister dans `C` et le type `t` dans `I`, en haut de `js/app.js`.
- Ajouter une photo : la déposer dans `data/photos/` et renseigner `img` (ex. `"data/photos/21.jpg"`).
- Les données sont en `.js` (et non en `.json`) pour que la carte marche aussi en double-clic, sans serveur.

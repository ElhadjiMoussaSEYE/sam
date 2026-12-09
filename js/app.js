(function () {
  const P = window.POINTS;
  const $ = id => document.getElementById(id);
  const list = $('l'), search = $('q'), filters = $('f'), dlg = $('z');

  // Couleur par catégorie, icône par type de lieu
  const C = {'Écoles primaires':'#1d6fb8','Collèges et lycées':'#6a3fa0','Petite enfance':'#c26a00','Santé':'#c0262d','Pharmacies':'#0b7a43','Police':'#23324d','Mosquée':'#7a5a30'};
  const I = {'École primaire':'🏫','Collège / lycée':'🎓','Case des tout-petits':'🧸','Clinique':'🩺','Hôpital':'🏥','Dispensaire':'⚕️','Pharmacie':'<svg viewBox="0 0 24 24" width="1.1em" height="1.1em" style="vertical-align:middle" aria-hidden="true"><path fill="#00a651" d="M8 2h8v6h6v8h-6v6H8v-6H2V8h6z"/></svg>','Police':'👮','Mosquée':'🕌'};

  // Carte et fonds de carte
  const map = L.map('map');
  const plan = L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png', {maxZoom:19, attribution:'© OpenStreetMap, © CARTO'});
  const rues = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {maxZoom:19, attribution:'© Esri'}).addTo(map);
  const osm = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom:19, referrerPolicy:'strict-origin-when-cross-origin', attribution:'© OpenStreetMap'});
  const sat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {maxZoom:19, attribution:'© Esri'});
  // OSM refuse les pages ouvertes en file:// : on ne le met par défaut que si le site est servi en http(s)
  if (location.protocol.startsWith('http')) { map.removeLayer(rues); osm.addTo(map); }

  const ctl = L.control.layers({'OpenStreetMap (Leaflet)':osm, 'Rues':rues, 'Plan clair':plan, 'Satellite':sat}, null, {collapsed:false}).addTo(map);
  L.control.scale({imperial:false}).addTo(map);

  const msg = L.control({position:'bottomleft'});
  msg.onAdd = () => {
    const d = L.DomUtil.create('div');
    d.style.cssText = 'background:#fff;color:#900;padding:8px;max-width:260px;display:none';
    d.textContent = 'Le fond de carte ne se charge pas. Vérifiez votre connexion internet ou choisissez un autre fond.';
    return d;
  };
  msg.addTo(map);
  [osm, rues, plan, sat].forEach(t => t.on('tileerror', () => msg.getContainer().style.display = 'block')
                                       .on('tileload',  () => msg.getContainer().style.display = 'none'));

  // Couches de lieux
  const group = L.layerGroup().addTo(map);
  const active = new Set(Object.keys(C));

  const popupHtml = p => `<b>${p.n}</b><br>${p.t}<br>`
    + `${p.q ? 'Quartier : ' + p.q : 'Hors des quartiers de la couche'}<br>`
    + `${p.k != null ? 'Salles de classe : ' + p.k + '<br>' : ''}`
    + `${p.ok ? 'En fonctionnement' : 'Hors service'}<br>`
    + `<small>Collecté le ${p.d.split('-').reverse().join('/')}</small>`
    + `${p.img ? `<br><img src="${p.img}" alt="Photo : ${p.n}">` : '<br><i>Pas de photo</i>'}`
    + `<br><a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${p.ll}">Itinéraire</a>`;

  P.forEach(p => {
    p.m = L.marker(p.ll, {
      title: p.n,
      alt: p.t + ' : ' + p.n,
      icon: L.divIcon({className:'', html:`<div class="ic" style="border-color:${C[p.c]}">${I[p.t]}</div>`, iconSize:[34,34], iconAnchor:[17,17], popupAnchor:[0,-16], tooltipAnchor:[17,0]})
    }).bindTooltip(p.n).bindPopup(popupHtml(p), {maxHeight:320});
  });

  // Clic sur la photo d'un popup : affichage en grand
  map.on('popupopen', e => {
    const img = e.popup.getElement().querySelector('img');
    if (img) img.onclick = () => { dlg.firstElementChild.src = img.src; dlg.showModal(); };
  });

  // Recherche et filtres (sans accents ni majuscules)
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function draw() {
    group.clearLayers();
    list.innerHTML = '';
    P.filter(p => active.has(p.c) && norm(p.n + ' ' + p.t).includes(norm(search.value))).forEach(p => {
      group.addLayer(p.m);
      const b = document.createElement('button');
      b.style.setProperty('--c', C[p.c]);
      b.innerHTML = `${I[p.t]} ${p.n}<small>${p.t}</small>`;
      b.onclick = () => { map.setView(p.ll, 18, {animate:false}); p.m.openPopup(); };
      list.append(b);
    });
    if (!list.children.length) list.textContent = 'Aucun lieu trouvé. Modifiez la recherche ou les filtres.';
  }
  Object.keys(C).forEach(c => {
    const b = document.createElement('button');
    b.style.setProperty('--c', C[c]);
    b.textContent = c + ' (' + P.filter(p => p.c == c).length + ')';
    b.setAttribute('aria-pressed', true);
    b.onclick = () => { active.has(c) ? active.delete(c) : active.add(c); b.setAttribute('aria-pressed', active.has(c)); draw(); };
    filters.append(b);
  });
  search.oninput = draw;

  // Couches de contours (cochables dans le contrôle des fonds de carte)
  const quart = L.geoJSON(window.QUARTIERS, {
    style: {color:'#b45309', weight:1, fillOpacity:.04},
    onEachFeature: (x, y) => y.bindTooltip(x.properties.n, {sticky:true})
  }).addTo(map);
  const lim = L.geoJSON(window.LIMITE, {interactive:false, style:{color:'#c0262d', weight:4, fill:false}}).addTo(map);
  ctl.addOverlay(lim, 'Limite de Sam Notaire');
  ctl.addOverlay(quart, 'Quartiers');

  map.fitBounds(lim.getBounds().extend(P.map(p => p.ll)), {padding:[20,20]});
  draw();
})();

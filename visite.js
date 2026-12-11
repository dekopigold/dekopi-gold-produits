/* Visite guidée de la page Produits.
   Elle s'ouvre seule à la première visite, en 5 étapes courtes (Suivant, Retour, Passer).
   Une fois vue ou passée, elle ne revient plus : la marque « dg-visite-produits » est gardée dans le navigateur.
   Le bouton « Visite guidée » sous le titre de la page la relance quand on veut.
   Clavier : flèches droite et gauche pour avancer ou reculer, Échap pour fermer. */
(function(){
  var CLE = "dg-visite-produits";
  var calme = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var ETAPES = [
    { cible: null,
      fr: { t: "Bienvenue chez DEKOPI GOLD", p: "J'aide les PME et PMI du Togo à passer au numérique. Voici la page en 4 points, ça prend 20 secondes." },
      en: { t: "Welcome to DEKOPI GOLD", p: "I help SMEs in Togo go digital. Here is this page in 4 points, it takes 20 seconds." } },
    { cible: function(){ return document.querySelector(".filtres"); },
      fr: { t: "Choisissez une catégorie", p: "Logiciels, services, guides ou formations : un clic et seules les offres qui vous intéressent restent affichées." },
      en: { t: "Pick a category", p: "Software, services, guides or training: one click and only the offers you care about stay on screen." } },
    { cible: function(){ var c = premiereCarte(); return c && (c.querySelector(".prix") || c); },
      fr: { t: "Le prix est affiché", p: "Quand le prix est fixé, il est écrit sur la carte, en francs CFA. Sinon, je vous fais un devis gratuit." },
      en: { t: "The price is shown", p: "When the price is set, it is written on the card, in CFA francs. Otherwise, I give you a free quote." } },
    { cible: function(){ var c = premiereCarte(); return c && c.querySelector(".btn"); },
      fr: { t: "Commandez sur WhatsApp", p: "Ce bouton ouvre WhatsApp avec le message déjà écrit. Vous n'avez plus qu'à l'envoyer." },
      en: { t: "Order on WhatsApp", p: "This button opens WhatsApp with the message already written. All you have to do is send it." } },
    { cible: function(){ return document.querySelector("a.wa"); },
      fr: { t: "Une question ?", p: "Ce bouton vert reste toujours en bas de l'écran. Écrivez-moi quand vous voulez, je réponds vite." },
      en: { t: "A question?", p: "This green button always stays at the bottom of the screen. Write to me any time, I reply quickly." } }
  ];
  var MOTS = {
    fr: { suivant: "Suivant", retour: "Retour", passer: "Passer", fin: "C'est parti", sur: " sur ", etape: "Étape ", fermer: "Fermer la visite" },
    en: { suivant: "Next", retour: "Back", passer: "Skip", fin: "Let's go", sur: " of ", etape: "Step ", fermer: "Close the tour" }
  };

  var fond, trou, bulle, titre, texte, compteur, bRetour, bSuivant, bPasser, points;
  var i = 0, ouverte = false, avantFocus = null, attente = null;

  function langue(){ return document.documentElement.lang === "en" ? "en" : "fr"; }
  function premiereCarte(){
    var cs = document.querySelectorAll("#produits .carte");
    for(var k = 0; k < cs.length; k++) if(!cs[k].hidden) return cs[k];
    return null;
  }
  function etroit(){ return window.innerWidth < 640; }

  function construire(){
    fond = document.createElement("div");
    fond.className = "visite";
    fond.innerHTML =
      '<div class="visite-voile"></div>' +
      '<div class="visite-trou" aria-hidden="true"></div>' +
      '<div class="visite-bulle" role="dialog" aria-modal="true" aria-labelledby="visite-titre" aria-describedby="visite-texte" tabindex="-1">' +
        '<button type="button" class="visite-x" data-v="passer"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg><span class="sr-only"></span></button>' +
        '<p class="visite-compte" aria-live="polite"></p>' +
        '<h2 id="visite-titre"></h2>' +
        '<p id="visite-texte"></p>' +
        '<div class="visite-points" aria-hidden="true"></div>' +
        '<div class="visite-actions">' +
          '<button type="button" class="visite-passer" data-v="passer"></button>' +
          '<span class="visite-nav">' +
            '<button type="button" class="btn btn-ligne" data-v="retour"></button>' +
            '<button type="button" class="btn btn-or" data-v="suivant"></button>' +
          '</span>' +
        '</div>' +
      '</div>';
    document.body.appendChild(fond);
    trou = fond.querySelector(".visite-trou");
    bulle = fond.querySelector(".visite-bulle");
    titre = fond.querySelector("#visite-titre");
    texte = fond.querySelector("#visite-texte");
    compteur = fond.querySelector(".visite-compte");
    points = fond.querySelector(".visite-points");
    bRetour = fond.querySelector('[data-v="retour"]');
    bSuivant = fond.querySelector('[data-v="suivant"]');
    bPasser = fond.querySelector(".visite-passer");
    ETAPES.forEach(function(){ points.appendChild(document.createElement("span")); });

    fond.addEventListener("click", function(e){
      var b = e.target.closest("[data-v]");
      if(!b) return;
      var v = b.getAttribute("data-v");
      if(v === "passer") fermer();
      else if(v === "retour") aller(i - 1);
      else if(v === "suivant") i < ETAPES.length - 1 ? aller(i + 1) : fermer();
    });
    fond.addEventListener("keydown", function(e){
      if(e.key === "Escape"){ e.preventDefault(); fermer(); }
      else if(e.key === "ArrowRight"){ if(i < ETAPES.length - 1) aller(i + 1); }
      else if(e.key === "ArrowLeft"){ if(i > 0) aller(i - 1); }
      else if(e.key === "Tab"){ /* le focus reste dans la bulle */
        var f = bulle.querySelectorAll("button:not([hidden])"), a = f[0], z = f[f.length - 1];
        if(e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); }
        else if(!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); }
      }
    });
    window.addEventListener("resize", placer);
    window.addEventListener("scroll", placer, { passive: true });
  }

  function textes(){
    var l = langue(), m = MOTS[l], e = ETAPES[i][l], der = i === ETAPES.length - 1;
    titre.textContent = e.t;
    texte.textContent = e.p;
    compteur.textContent = m.etape + (i + 1) + m.sur + ETAPES.length;
    bRetour.textContent = m.retour;
    bRetour.hidden = i === 0;
    bSuivant.textContent = der ? m.fin : m.suivant;
    bPasser.textContent = m.passer;
    bPasser.hidden = der;
    fond.querySelector(".visite-x .sr-only").textContent = m.fermer;
    Array.prototype.forEach.call(points.children, function(p, k){ p.className = k === i ? "on" : ""; });
  }

  /* amène la cible à l'écran, sous l'en-tête et hors de la bulle quand elle est posée en bas (téléphone) */
  function montrer(el){
    var r = el.getBoundingClientRect();
    if(getComputedStyle(el).position === "fixed") return;
    var haut = 100, bas = window.innerHeight - (etroit() ? bulle.offsetHeight + 28 : 40);
    if(r.top >= haut && r.bottom <= bas) return;
    var place = bas - haut, y = window.scrollY + r.top - haut;
    if(r.height < place) y -= (place - r.height) / 3;
    window.scrollTo({ top: Math.max(0, y), behavior: calme ? "auto" : "smooth" });
  }

  function placer(){
    if(!ouverte) return;
    var e = ETAPES[i], el = e.cible && e.cible();
    bulle.classList.remove("visite-haut", "visite-bas", "visite-milieu");
    bulle.style.left = bulle.style.top = "";
    if(!el){
      trou.hidden = true;
      fond.classList.add("sans-cible");
      bulle.classList.add("visite-milieu");
      return;
    }
    fond.classList.remove("sans-cible");
    trou.hidden = false;
    var r = el.getBoundingClientRect(), m = 8;
    trou.style.left = (r.left - m) + "px";
    trou.style.top = (r.top - m) + "px";
    trou.style.width = (r.width + 2 * m) + "px";
    trou.style.height = (r.height + 2 * m) + "px";

    var h = bulle.offsetHeight, w = bulle.offsetWidth, vh = window.innerHeight, vw = window.innerWidth;
    if(etroit()){
      /* téléphone : la bulle est posée en bas, ou en haut si la cible est dans la moitié basse */
      bulle.classList.add(r.top + r.height / 2 > vh / 2 && r.top > h + 100 ? "visite-haut" : "visite-bas");
      return;
    }
    var top = r.bottom + 16;
    if(top + h > vh - 12) top = r.top - h - 16;
    if(top < 12) top = Math.min(vh - h - 12, Math.max(12, r.bottom + 16));
    var left = Math.min(vw - w - 12, Math.max(12, r.left + r.width / 2 - w / 2));
    bulle.style.top = top + "px";
    bulle.style.left = left + "px";
  }

  function aller(n){
    i = Math.max(0, Math.min(ETAPES.length - 1, n));
    textes();
    var el = ETAPES[i].cible && ETAPES[i].cible();
    if(el) montrer(el);
    placer();
    clearTimeout(attente);
    attente = setTimeout(placer, calme ? 0 : 450); /* après le défilement doux */
    bSuivant.focus({ preventScroll: true });
  }

  function ouvrir(){
    if(ouverte) return;
    if(!fond) construire();
    var inv = document.getElementById("invite");
    if(inv && inv.open) return;
    avantFocus = document.activeElement;
    ouverte = true;
    fond.hidden = false;
    document.documentElement.classList.add("visite-ouverte");
    aller(0);
  }

  function fermer(){
    if(!ouverte) return;
    ouverte = false;
    clearTimeout(attente);
    fond.hidden = true;
    document.documentElement.classList.remove("visite-ouverte");
    try{ localStorage.setItem(CLE, "1"); }catch(e){}
    if(avantFocus && avantFocus.focus && avantFocus !== document.body) avantFocus.focus({ preventScroll: true });
  }

  /* relance à la demande */
  document.querySelectorAll("[data-visite]").forEach(function(b){
    b.hidden = false;
    b.addEventListener("click", function(){ window.scrollTo({ top: 0, behavior: "auto" }); ouvrir(); });
  });

  /* première visite : on attend que la page soit posée */
  var vue = false;
  try{ vue = localStorage.getItem(CLE) === "1"; }catch(e){ vue = true; }
  if(!vue && !location.hash) setTimeout(ouvrir, 1200);
})();

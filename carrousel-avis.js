/* Carrousel des avis clients (page Sites livrés), sans bibliothèque.
   Le défilement est natif (scroll-snap) : il marche au doigt, à la molette, au clavier et sans ce script.
   Ce script ajoute seulement les flèches et les points. Pas de défilement automatique (règle du site :
   jamais de boucle), et un passage instantané quand la personne a demandé moins de mouvement. */
(function(){
  var piste = document.getElementById("avis-piste");
  if(!piste) return;
  var section = piste.closest(".temoignages");
  var fleches = section.querySelector(".avis-fleches");
  var prec = section.querySelector(".avis-prec");
  var suiv = section.querySelector(".avis-suiv");
  var zonePoints = section.querySelector(".avis-points");
  var avis = Array.prototype.slice.call(piste.querySelectorAll(".avis"));
  var reduit = window.matchMedia("(prefers-reduced-motion: reduce)");
  var points = [];

  function comportement(){ return reduit.matches ? "auto" : "smooth"; }
  function pas(){ return avis.length > 1 ? avis[1].offsetLeft - avis[0].offsetLeft : piste.clientWidth; }
  function parVue(){ return Math.max(1, Math.round(piste.clientWidth / pas())); }
  function nbPages(){ return Math.max(1, avis.length - parVue() + 1); }
  function indexActuel(){ return Math.round(piste.scrollLeft / pas()); }
  function aller(i){
    i = Math.max(0, Math.min(i, nbPages() - 1));
    piste.scrollTo({ left: i * pas(), behavior: comportement() });
  }

  function construirePoints(){
    var n = nbPages();
    fleches.hidden = n < 2;
    if(points.length === n) return;
    zonePoints.innerHTML = "";
    points = [];
    if(n < 2) return;
    for(var i = 0; i < n; i++){
      var b = document.createElement("button");
      b.type = "button";
      b.tabIndex = -1;
      b.addEventListener("click", aller.bind(null, i));
      zonePoints.appendChild(b);
      points.push(b);
    }
  }

  function majEtat(){
    var i = indexActuel(), fin = piste.scrollWidth - piste.clientWidth - 4;
    prec.disabled = piste.scrollLeft <= 4;
    suiv.disabled = piste.scrollLeft >= fin;
    points.forEach(function(p, k){ p.setAttribute("aria-current", k === Math.min(i, points.length - 1) ? "true" : "false"); });
  }

  prec.addEventListener("click", function(){ aller(indexActuel() - parVue()); });
  suiv.addEventListener("click", function(){ aller(indexActuel() + parVue()); });
  piste.addEventListener("keydown", function(e){
    if(e.key === "ArrowRight"){ e.preventDefault(); aller(indexActuel() + 1); }
    else if(e.key === "ArrowLeft"){ e.preventDefault(); aller(indexActuel() - 1); }
  });

  var attente;
  piste.addEventListener("scroll", function(){
    cancelAnimationFrame(attente);
    attente = requestAnimationFrame(majEtat);
  }, { passive: true });
  window.addEventListener("resize", function(){ construirePoints(); majEtat(); });

  construirePoints();
  majEtat();
})();

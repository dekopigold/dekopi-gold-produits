/* Animations communes à toutes les pages du site (styles dans animations.css).
   - Partout : menu collant qui s'affine, menu déroulant des catégories, bouton « haut de page »,
     apparition des cartes au changement de filtre, boutons qui s'enfoncent à l'appui (CSS).
   - Seulement avec une souris (pas sur téléphone ni tablette) : bouton magnétique, lumière qui suit
     la souris, carte inclinée, curseur personnalisé.
   - Rien qui bouge quand la personne a demandé moins de mouvement (classe « anim » posée par anim-tete.js). */
(function(){
  var racine = document.documentElement;
  var mouvement = racine.classList.contains("anim");
  var souris = mouvement && window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  var doux = mouvement ? "smooth" : "auto";

  /* 10. Bouton « haut de page » : il remplace le coin du bouton WhatsApp quand celui-ci n'est pas affiché */
  var haut = document.getElementById("remonter");
  if(haut){
    var wa = document.querySelector(".wa"), barre = document.querySelector(".barre-bas");
    function placer(){
      /* WOE CS et Lotus QS : sur téléphone, une barre WhatsApp est collée en bas ; le bouton se pose au-dessus */
      var hBarre = barre && getComputedStyle(barre).display !== "none" ? barre.offsetHeight : 0;
      haut.style.bottom = hBarre ? (hBarre + 16) + "px" : "";
      haut.classList.toggle("seul", !hBarre && (!wa || getComputedStyle(wa).display === "none"));
    }
    placer();
    window.addEventListener("resize", placer);
    haut.addEventListener("click", function(e){
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: doux });
      var logo = document.querySelector(".logo");
      if(logo) logo.focus({ preventScroll: true });
    });
  }

  /* 5. Menu collant + 10. : un seul écouteur de défilement, calculé une fois par image */
  var attente = false;
  function surDefilement(){
    attente = false;
    var y = window.scrollY;
    racine.classList.toggle("tete-reduite", y > 40);
    if(haut) haut.classList.toggle("vu", y > window.innerHeight * 1.2);
  }
  window.addEventListener("scroll", function(){
    if(!attente){ attente = true; requestAnimationFrame(surDefilement); }
  }, { passive: true });
  surDefilement();

  /* 7. Menu déroulant : clic sur la flèche, Échap pour fermer.
        Un choix mène à produits.html#cat-… ; sur la page Produits, il applique directement le filtre. */
  function filtrer(cat){
    var f = document.querySelector('.filtres button[data-f="' + cat + '"]');
    var zone = document.getElementById("produits");
    if(!f || !zone) return false;
    f.click();
    zone.scrollIntoView({ behavior: doux });
    return true;
  }
  var deroule = document.querySelector(".deroule");
  if(deroule){
    var btn = deroule.querySelector(".deroule-btn");
    function fermer(){ deroule.classList.remove("ouvert"); btn.setAttribute("aria-expanded", "false"); }
    btn.addEventListener("click", function(){
      var ouvert = !deroule.classList.contains("ouvert");
      deroule.classList.toggle("ouvert", ouvert);
      btn.setAttribute("aria-expanded", String(ouvert));
    });
    document.addEventListener("click", function(e){ if(!deroule.contains(e.target)) fermer(); });
    deroule.addEventListener("keydown", function(e){ if(e.key === "Escape"){ fermer(); btn.focus(); } });
    deroule.querySelectorAll("[data-cat]").forEach(function(a){
      a.addEventListener("click", function(e){
        if(!filtrer(a.getAttribute("data-cat"))) return; /* autre page : le lien s'ouvre normalement */
        e.preventDefault();
        fermer();
        if(document.activeElement) document.activeElement.blur();
        history.replaceState(null, "", "#cat-" + a.getAttribute("data-cat"));
      });
    });
  }
  /* arrivée sur produits.html#cat-… depuis une autre page */
  var m = /^#cat-([a-z]+)$/.exec(location.hash);
  if(m) window.addEventListener("load", function(){ filtrer(m[1]); });

  /* 4. Apparition au changement de filtre : les cartes visibles arrivent l'une après l'autre */
  if(mouvement){
    document.querySelectorAll(".filtres button").forEach(function(b){
      b.addEventListener("click", function(){
        var zone = b.closest("section") || document;
        var i = 0;
        zone.querySelectorAll(".carte").forEach(function(c){
          c.classList.remove("entre");
          if(c.hidden) return;
          void c.offsetWidth;
          c.style.animationDelay = Math.min(i++, 8) * 0.05 + "s";
          c.classList.add("entre");
        });
      });
    });
    document.addEventListener("animationend", function(e){
      if(e.target.classList && e.target.classList.contains("entre")){ e.target.classList.remove("entre"); e.target.style.animationDelay = ""; }
    });
  }

  if(!souris) return;
  racine.classList.add("souris");

  /* 2 et 3. Lumière qui suit la souris + carte qui s'incline (6° au plus).
        Pas sur les cartes des carrousels qui défilent : elles bougent déjà. */
  document.querySelectorAll("main .carte, main .choix-carte, main .module, main .formule").forEach(function(c){
    if(c.closest(".car-piste, .piste")) return;
    c.classList.add("eclaire");
    /* une carte très large s'incline moins */
    var max = c.getBoundingClientRect().width > 600 ? 2 : 6;
    c.addEventListener("pointermove", function(e){
      var r = c.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
      c.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      c.style.setProperty("--ry", ((x - 0.5) * 2 * max).toFixed(2) + "deg");
      c.style.setProperty("--rx", ((0.5 - y) * 2 * max).toFixed(2) + "deg");
      c.classList.add("incline");
    });
    c.addEventListener("pointerleave", function(){
      c.classList.remove("incline");
      c.style.removeProperty("--rx"); c.style.removeProperty("--ry");
    });
  });

  /* 1. Bouton magnétique : le bouton est attiré vers la souris (8 px au plus) */
  document.querySelectorAll("main .btn, header .btn, .wa, .remonter").forEach(function(b){
    if(b.closest(".car-piste, .piste")) return;
    b.addEventListener("pointermove", function(e){
      var r = b.getBoundingClientRect();
      var dx = (e.clientX - r.left - r.width / 2) / (r.width / 2);
      var dy = (e.clientY - r.top - r.height / 2) / (r.height / 2);
      b.style.translate = (dx * 8).toFixed(1) + "px " + (dy * 6).toFixed(1) + "px";
    });
    b.addEventListener("pointerleave", function(){ b.style.translate = ""; });
  });

  /* 8. Curseur personnalisé : un anneau qui suit la flèche avec un léger retard, et grossit sur les liens */
  var anneau = document.createElement("div");
  anneau.className = "curseur";
  anneau.setAttribute("aria-hidden", "true");
  document.body.appendChild(anneau);
  var cx = -100, cy = -100, ax = -100, ay = -100, boucle = 0;
  function suivre(){
    ax += (cx - ax) * 0.22; ay += (cy - ay) * 0.22;
    anneau.style.transform = "translate(" + ax.toFixed(1) + "px," + ay.toFixed(1) + "px)";
    /* la boucle s'arrête dès que l'anneau a rattrapé la souris : rien ne tourne au repos */
    boucle = (Math.abs(cx - ax) > 0.3 || Math.abs(cy - ay) > 0.3) ? requestAnimationFrame(suivre) : 0;
  }
  document.addEventListener("pointermove", function(e){
    if(e.pointerType !== "mouse") return;
    if(!anneau.classList.contains("vu")){ ax = e.clientX; ay = e.clientY; anneau.classList.add("vu"); }
    cx = e.clientX; cy = e.clientY;
    anneau.classList.toggle("sur-lien", !!e.target.closest("a, button, summary, [role=button], .carte[tabindex]"));
    if(!boucle) boucle = requestAnimationFrame(suivre);
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", function(){ anneau.classList.remove("vu"); });
})();

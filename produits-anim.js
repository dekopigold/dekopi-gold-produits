/* Animations de la page Produits (styles dans produits-anim.css).
   - Partout : menu collant qui s'affine, menu déroulant des catégories, bouton « haut de page »,
     apparition des cartes au changement de filtre.
   - Seulement avec une souris (pas sur téléphone ni tablette) : bouton magnétique, lumière qui suit
     la souris, carte inclinée, curseur personnalisé.
   - Rien qui bouge quand la personne a demandé moins de mouvement (classe « anim » posée par anim-tete.js). */
(function(){
  var racine = document.documentElement;
  var mouvement = racine.classList.contains("anim");
  var souris = mouvement && window.matchMedia("(hover:hover) and (pointer:fine)").matches;

  /* 5. Menu collant + 10. bouton « haut de page » : un seul écouteur de défilement, calculé une fois par image */
  var haut = document.getElementById("haut");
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

  /* 9. Défilement doux : le CSS le fait déjà (scroll-behavior) ; le bouton remonte sans laisser « #top » dans l'adresse */
  if(haut) haut.addEventListener("click", function(e){
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: mouvement ? "smooth" : "auto" });
    var logo = document.querySelector(".logo");
    if(logo) logo.focus({ preventScroll: true });
  });

  /* 7. Menu déroulant : clic sur la flèche, Échap pour fermer ; un choix applique le filtre de la catégorie */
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
        var f = document.querySelector('.filtres button[data-f="' + a.getAttribute("data-cat") + '"]');
        if(!f) return;
        e.preventDefault();
        f.click();
        fermer();
        if(document.activeElement) document.activeElement.blur();
        document.getElementById("produits").scrollIntoView({ behavior: mouvement ? "smooth" : "auto" });
      });
    });
  }

  /* 4. Apparition au changement de filtre : les cartes visibles arrivent l'une après l'autre */
  if(mouvement){
    document.querySelectorAll(".filtres button").forEach(function(b){
      b.addEventListener("click", function(){
        var i = 0;
        document.querySelectorAll("#produits .carte").forEach(function(c){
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

  /* 2 et 3. Lumière qui suit la souris + carte qui s'incline (6° au plus) */
  document.querySelectorAll("#produits .carte").forEach(function(c){
    c.addEventListener("pointermove", function(e){
      var r = c.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
      c.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      /* la grande carte est très large : on l'incline moins */
      var max = c.classList.contains("carte-grande") ? 2 : 6;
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
  document.querySelectorAll("#produits .btn, .wa, .haut").forEach(function(b){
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
    anneau.classList.toggle("sur-lien", !!e.target.closest("a, button, summary, [role=button]"));
    if(!boucle) boucle = requestAnimationFrame(suivre);
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", function(){ anneau.classList.remove("vu"); });
})();

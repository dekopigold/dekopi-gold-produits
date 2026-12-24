/* Page Produits : mise en page de Fibonacci (styles dans produits.css).
   Sans ce script la page reste complète : la mosaïque « Tous » est entièrement en CSS. */
(function(){
  var grille = document.querySelector("#produits .grille");
  if(!grille) return;
  var cartes = Array.prototype.slice.call(grille.querySelectorAll("article.carte"));
  var plan = document.querySelectorAll("[data-plan]");
  var filtres = document.querySelectorAll(".filtres button");

  /* Largeurs pour n cartes. Chaque ligne fait 13 : 5+3+5, ou 8+5 puis 5+8 quand n n'est pas un multiple de 3. */
  function lignes(n, trios){
    if(n === 1) return [13];
    var paires = trios ? (n % 3 === 0 ? 0 : n % 3 === 1 ? 2 : 1) : Math.floor(n / 2);
    var r = !trios && n % 2 ? [13] : [];
    for(var p = 0; p < paires; p++) r = r.concat(p % 2 ? [5, 8] : [8, 5]);
    while(r.length < n) r.push(5, 3, 5);
    return r;
  }

  function appliquer(cat){
    grille.setAttribute("data-vue", cat);
    filtres.forEach(function(b){ b.setAttribute("aria-pressed", String(b.getAttribute("data-f") === cat)); });
    plan.forEach(function(a){
      if(a.getAttribute("data-plan") === cat) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    var vues = cartes.filter(function(c){ return cat !== "tous" && c.getAttribute("data-cat") === cat; });
    var large = lignes(vues.length, true), moyen = lignes(vues.length, false);
    cartes.forEach(function(c){
      var k = vues.indexOf(c);
      if(k < 0){ c.removeAttribute("data-l"); c.removeAttribute("data-m"); return; }
      c.setAttribute("data-l", large[k]); c.setAttribute("data-m", moyen[k]);
    });
  }
  filtres.forEach(function(b){
    b.addEventListener("click", function(){ appliquer(b.getAttribute("data-f")); });
  });
  appliquer("tous");

  /* Plan des catégories : le nombre d'offres est recompté, et un clic applique le filtre */
  var doux = document.documentElement.classList.contains("anim") ? "smooth" : "auto";
  plan.forEach(function(a){
    var cat = a.getAttribute("data-plan");
    a.querySelector("b").textContent = cartes.filter(function(c){ return c.getAttribute("data-cat") === cat; }).length;
    a.addEventListener("click", function(e){
      var f = document.querySelector('.filtres button[data-f="' + cat + '"]');
      if(!f) return;
      e.preventDefault();
      f.click();
      f.focus({ preventScroll: true });
      document.getElementById("produits").scrollIntoView({ behavior: doux });
      history.replaceState(null, "", "#cat-" + cat);
    });
  });

  /* La spirale se trace une seule fois, quand le premier rectangle est bien visible et la visite guidée fermée */
  var spirale = grille.querySelector(".spirale");
  if(spirale && doux === "smooth" && "IntersectionObserver" in window){
    var obs = new IntersectionObserver(function(es){
      if(!es[0].isIntersecting || grille.getAttribute("data-vue") !== "tous" || document.documentElement.classList.contains("visite-ouverte")) return;
      obs.disconnect();
      spirale.classList.add("trace");
      spirale.addEventListener("animationend", function(e){ if(e.target === spirale) spirale.remove(); });
    }, { threshold: [0, .25, .4, .55, .7] });
    obs.observe(cartes[0]);
  }
})();

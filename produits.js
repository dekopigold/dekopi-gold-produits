/* Page Produits : quand une catégorie est choisie, les cartes restantes gardent des rangées de Fibonacci
   (3 cartes égales, ou des paires 8 + 5 puis 5 + 8). La vue « Tous » est entièrement dans produits.css. */
(function(){
  var grille = document.querySelector("#produits .grille");
  if(!grille) return;
  var cartes = Array.prototype.slice.call(grille.querySelectorAll("article.carte"));

  /* largeurs sur 39 colonnes : 39 = toute la rangée, 24 = 8/13, 15 = 5/13, 13 = un tiers */
  function paires(n){
    var r = [];
    for(var p = 0; p < n; p++) r = r.concat(p % 2 ? [15, 24] : [24, 15]);
    return r;
  }
  function ordinateur(n){
    if(n === 1) return [39];
    var r = paires(n % 3 === 0 ? 0 : n % 3 === 1 ? 2 : 1);
    while(r.length < n) r.push(13);
    return r;
  }
  function tablette(n){ return (n % 2 ? [39] : []).concat(paires(Math.floor(n / 2))); }

  document.querySelectorAll(".filtres button").forEach(function(b){
    b.addEventListener("click", function(){
      var cat = b.getAttribute("data-f");
      grille.setAttribute("data-vue", cat);
      var vues = cartes.filter(function(c){ return cat !== "tous" && c.getAttribute("data-cat") === cat; });
      var l = ordinateur(vues.length), m = tablette(vues.length);
      cartes.forEach(function(c){
        var k = vues.indexOf(c);
        if(k < 0){ c.removeAttribute("data-l"); c.removeAttribute("data-m"); return; }
        c.setAttribute("data-l", l[k]); c.setAttribute("data-m", m[k]);
      });
    });
  });
})();

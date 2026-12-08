/* главная: карточки «Читать авторов» появляются при прокрутке */
(function(){
  var d=document,js=d.documentElement.classList.contains('js'),cards=[].slice.call(d.querySelectorAll('.bento .rcard'));
  if(!cards.length)return;
  cards.forEach(function(c,i){c.style.setProperty('--d',((i%3)*.12)+'s')});
  var K=window.kultDialog,dlg=K&&K(d.getElementById('sub-dlg'));
  cards.forEach(function(c){c.addEventListener('click',function(){if(dlg)dlg.open()})});
  if(js&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.18,rootMargin:'0px 0px -6% 0px'});
    cards.forEach(function(c){io.observe(c)});
  }else cards.forEach(function(c){c.classList.add('in')});
})();

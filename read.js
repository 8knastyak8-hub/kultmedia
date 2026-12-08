/* страница «Читать»: фильтр, появление карточек, рассказ дня, окна */
(function(){
  var d=document,chips=[].slice.call(d.querySelectorAll('.chip')),works=[].slice.call(d.querySelectorAll('.work')),box=d.querySelector('.works'),feat=d.querySelector('.rfeat');
  var K=window.kultDialog;if(!K)return;
  var sub=K(d.getElementById('sub-dlg')),free=K(d.getElementById('free-dlg'));
  var js=d.documentElement.classList.contains('js');
  function stagger(){var i=0;works.forEach(function(w){if(!w.hidden)w.style.setProperty('--i',i++)})}
  stagger();
  if(box){
    if(js&&'IntersectionObserver' in window){
      var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){box.classList.add('in');io.disconnect()}})},{threshold:.08,rootMargin:'0px 0px -4% 0px'});
      io.observe(box);
    }else box.classList.add('in');
  }
  /* при заходе на страницу квадрат рассказа дня становится чёрным, потом рядом появляется надпись */
  if(feat&&js)setTimeout(function(){feat.classList.add('lit')},250);
  var lib=d.getElementById('library');
  chips.forEach(function(c){
    c.addEventListener('click',function(){
      var t=c.getAttribute('data-topic');
      chips.forEach(function(x){x.setAttribute('aria-pressed',x===c?'true':'false')});
      works.forEach(function(w){w.hidden=!(t==='all'||w.getAttribute('data-topic')===t)});
      stagger();
      if(lib)lib.classList.toggle('noarrow',!!(feat&&feat.hidden));
      if(box){box.classList.remove('in');void box.offsetWidth;requestAnimationFrame(function(){box.classList.add('in')})}
    });
  });
  works.forEach(function(w){
    var b=w.querySelector('.rcard');
    b.addEventListener('click',function(){var dlg=w.classList.contains('rfeat')?free:sub;if(dlg)dlg.open()});
  });
})();

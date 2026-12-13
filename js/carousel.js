/* горизонтальные карусели: появление, кнопки, перетаскивание */
(function(){
  var d=document,js=d.documentElement.classList.contains('js');
  [].forEach.call(d.querySelectorAll('.hs'),function(hs){
    var tr=hs.querySelector('.hs-track');if(!tr)return;
        // ЗАКОЛЬЦОВКА: клонируем карточки для бесконечной прокрутки
    var isMobile = window.matchMedia('(max-width: 760px)').matches;
    if (isMobile) {
      var cards = [].slice.call(tr.querySelectorAll('.acard'));
      cards.forEach(function(card){
        var clone = card.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true'); // Скрываем от скринридеров
        tr.appendChild(clone);
      });
    }
    [].forEach.call(tr.children,function(k,i){k.style.setProperty('--i',i)});
    if(js&&'IntersectionObserver' in window){
      var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){hs.classList.add('in');io.disconnect()}})},{threshold:.15,rootMargin:'0px 0px -4% 0px'});
      io.observe(hs);
    }else hs.classList.add('in');
    var cnt=hs.querySelector('.hs-count');
    function updCount(){
      if(!cnt)return;
      
      var allCards = tr.querySelectorAll('.acard');
      // Если мы на мобильном (где включена закольцовка), делим количество пополам
      var total = isMobile ? Math.ceil(allCards.length / 2) : allCards.length; 
      var idx = 1;
      
      if (allCards.length > 0 && tr.scrollWidth > tr.clientWidth) {
        var scrollLeft = tr.scrollLeft;
        for (var i = 0; i < allCards.length; i++) {
          if (allCards[i].offsetLeft - tr.offsetLeft <= scrollLeft + 50) {
            idx = i + 1;
          }
        }
      }
      
      // Если мы докрутили до клонов, возвращаем счетчик к началу
      if (isMobile && idx > total) {
        idx = idx - total;
      }
      
      cnt.textContent = idx + ' / ' + total;
    }

    tr.addEventListener('scroll',updCount);
    updCount();

    [].forEach.call(hs.querySelectorAll('.hs-btn'),function(b){
      b.addEventListener('click',function(){
        var dir = +b.getAttribute('data-dir');
        var scrollAmount = 296; // 280px (карточка) + 16px (отступ)
        
        // Логика закольцовки для кнопок
        if (isMobile) {
          var total = tr.querySelectorAll('.acard').length;
          var originalTotal = total / 2;
          var currentIdx = Math.round(tr.scrollLeft / scrollAmount);
          
          if (dir === 1 && currentIdx >= originalTotal - 1) {
            // Если мы в конце первой половины, перепрыгиваем в начало
            tr.scrollTo({left: 0, behavior: 'auto'});
            setTimeout(function(){ tr.scrollBy({left: scrollAmount, behavior: 'smooth'}); }, 50);
          } else if (dir === -1 && currentIdx <= 0) {
            // Если в начале, прыгаем в конец
            tr.scrollTo({left: scrollAmount * originalTotal, behavior: 'auto'});
            setTimeout(function(){ tr.scrollBy({left: -scrollAmount, behavior: 'smooth'}); }, 50);
          } else {
            tr.scrollBy({left: dir * scrollAmount, behavior:'smooth'});
          }
        } else {
          tr.scrollBy({left: dir * Math.max(240, tr.clientWidth * .8), behavior:'smooth'});
        }
        
        setTimeout(updCount, 400); 
      });
    });
    tr.addEventListener('keydown',function(e){
      if(e.key==='ArrowRight'){tr.scrollBy({left:300,behavior:'smooth'});e.preventDefault()}
      if(e.key==='ArrowLeft'){tr.scrollBy({left:-300,behavior:'smooth'});e.preventDefault()}
    });
    var down=false,sx=0,sl=0,moved=0;
    tr.addEventListener('pointerdown',function(e){
      if(e.pointerType!=='mouse'||e.button!==0)return;
      down=true;moved=0;sx=e.clientX;sl=tr.scrollLeft;
    });
    window.addEventListener('pointermove',function(e){
      if(!down)return;
      var dx=e.clientX-sx;moved=Math.max(moved,Math.abs(dx));
      if(moved>5)tr.classList.add('drag');
      tr.scrollLeft=sl-dx;
    });
    window.addEventListener('pointerup',function(){
      if(!down)return;down=false;
      setTimeout(function(){tr.classList.remove('drag')},0);
    });
    tr.addEventListener('click',function(e){if(moved>5){e.preventDefault();e.stopPropagation();moved=0}},true);
  });
})();

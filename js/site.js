/* общие скрипты сайта «Культ» */
(function(){
  var d=document;
  var js=d.documentElement.classList.contains('js');
  if(js){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:0,rootMargin:'0px 0px -6% 0px'});
    d.querySelectorAll('.wrap > *, .band p, footer').forEach(function(e){e.classList.add('rv');io.observe(e)});
    d.querySelectorAll('.stroke').forEach(function(e){io.observe(e)});
  }
  var boxes=d.querySelectorAll('#chk input'),vd=d.getElementById('vd');if(vd){
  function chk(){var c=0;boxes.forEach(function(b){if(b.checked)c++});
    if(c===boxes.length){vd.textContent='Можно отправлять';vd.className='verdict ok'}
    else{vd.textContent='Отмечено: '+c+' из '+boxes.length;vd.className='verdict'}}
  boxes.forEach(function(b){b.addEventListener('change',chk)});}
  var ta=d.getElementById('ta'),n=d.getElementById('n'),cs=d.getElementById('cs'),L=15000;
  if(ta)ta.addEventListener('input',function(){
    var v=ta.value.length;n.textContent=v.toLocaleString('ru-RU');
    cs.textContent=v===0?'':(v<=L?'Объём подходит':'Превышено на '+(v-L).toLocaleString('ru-RU')+' зн.');
  });
})();

(function(){
  var d=document,NS='http://www.w3.org/2000/svg',h=d.documentElement;
  var js=h.classList.contains('js');
  var items=[].slice.call(d.querySelectorAll('[data-ann]')).map(function(t,i){
    var type=t.getAttribute('data-ann');
       return {t:t,type:type,i:i,host:(type==='underline'||type==='circle')?t.closest('p'):t,on:!js,svg:null,isCircle:(type==='circle')};
  });
  if(!items.length)return;

  function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  function f(n){return Math.round(n*10)/10}
  function el(tag,at,par){var e=d.createElementNS(NS,tag);for(var k in at)e.setAttribute(k,at[k]);if(par)par.appendChild(e);return e}
  /* сглаженная «живая» линия через середины отрезков */
  function smooth(p){
    var s='M'+f(p[0][0])+' '+f(p[0][1]),i,m;
    if(p.length<3){return s+' L'+f(p[p.length-1][0])+' '+f(p[p.length-1][1])}
    for(i=1;i<p.length-1;i++){m=[(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2];s+=' Q'+f(p[i][0])+' '+f(p[i][1])+' '+f(m[0])+' '+f(m[1])}
    return s+' L'+f(p[p.length-1][0])+' '+f(p[p.length-1][1]);
  }

  /* медленно появляющийся рукописный текст правки */
  items.forEach(function(it){
    var tg=it.type==='edit'?it.t:(it.type==='feature'?it.t.querySelector('.rnote'):(it.type==='ihead'?it.t.querySelector('.inote'):null));
    if(!tg||tg.getAttribute('data-split'))return;
    var words=tg.textContent.trim().split(/\s+/);
    tg.textContent='';
    words.forEach(function(w,k){
      var s=d.createElement('span');s.className='w';s.style.setProperty('--i',k);s.textContent=w;
      tg.appendChild(s);if(k<words.length-1)tg.appendChild(d.createTextNode(' '));
    });
    tg.setAttribute('data-split','1');
  });

  function roundLoop(cx,cy,cw,ch,ex,ey,rcMax,r){
    var hw=cw/2+ex,hh=ch/2+ey,rc=Math.min(rcMax,hh,hw),A=hw-rc,Bv=hh-rc,qa=Math.PI/2*rc;
    var seg=[2*A,qa,2*Bv,qa,2*A,qa,2*Bv,qa],Lp=0,ki,j;
    for(ki=0;ki<8;ki++)Lp+=seg[ki];
    function pos(sx){
      var k=0,t;
      while(k<7&&sx>=seg[k]){sx-=seg[k];k++}
      switch(k){
        case 0:return [cx-A+sx,cy-hh,0,-1];
        case 1:t=-Math.PI/2+sx/rc;return [cx+A+rc*Math.cos(t),cy-Bv+rc*Math.sin(t),Math.cos(t),Math.sin(t)];
        case 2:return [cx+hw,cy-Bv+sx,1,0];
        case 3:t=sx/rc;return [cx+A+rc*Math.cos(t),cy+Bv+rc*Math.sin(t),Math.cos(t),Math.sin(t)];
        case 4:return [cx+A-sx,cy+hh,0,1];
        case 5:t=Math.PI/2+sx/rc;return [cx-A+rc*Math.cos(t),cy+Bv+rc*Math.sin(t),Math.cos(t),Math.sin(t)];
        case 6:return [cx-hw,cy+Bv-sx,-1,0];
        default:t=Math.PI+sx/rc;return [cx-A+rc*Math.cos(t),cy-Bv+rc*Math.sin(t),Math.cos(t),Math.sin(t)];
      }
    }
    var ph=r()*6.28,tilt=-.004+r()*.004,ov=Math.min(36,Math.max(18,A*.12+12)),tot=Lp+ov,steps=Math.max(36,Math.round(tot/12)),pts=[],sI,P;
    for(j=0;j<=steps;j++){
      sI=tot*j/steps;P=pos(sI%Lp);
      var tp=Math.max(0,Math.min(1,sI/60,(Lp-sI)/60)),dt=Math.max(0,Math.min(1,(sI-.72*Lp)/(.28*Lp)));
      var off=(.9*Math.sin(sI*.021+ph)+.5*Math.sin(sI*.047))*tp+1.3*dt*dt*(3-2*dt);
      pts.push([P[0]+P[2]*off,P[1]+P[3]*off+(P[0]-cx)*tilt]);
    }
    return pts;
  }

  function build(){
    items.forEach(function(it){
      if(it.svg&&it.svg.parentNode)it.svg.parentNode.removeChild(it.svg);
      var host=it.host,hr=host.getBoundingClientRect(),r=rng(it.i*977+13),paths=[],dots=[];
      var Wd=host.offsetWidth,Hd=host.offsetHeight,dl=.15,j,n,k;
      if(it.type==='underline'){
        var rs=[].filter.call(it.t.getClientRects(),function(q){return q.width>6});
        rs.forEach(function(q){
          var x0=q.left-hr.left-1,x1=q.right-hr.left+1,y=q.bottom-hr.top+1.2,pts=[],sl=-.3*r()-.1;
          n=Math.max(2,Math.round((x1-x0)/70));
          for(j=0;j<=n;j++)pts.push([x0+(x1-x0)*j/n-(j?0:2),y+sl*j/n*3+(r()-.5)*.3]);
          var dur=Math.max(.45,(x1-x0)/420);
          paths.push({d:smooth(pts),dl:dl,dur:dur});dl+=dur*.9;
          var p2=[],xa=x1-(x1-x0)*.06,xb=x0+(x1-x0)*.16;
          n=Math.max(2,Math.round((xa-xb)/70));
          for(j=0;j<=n;j++)p2.push([xa-(xa-xb)*j/n,y+3.2+sl*(1-j/n)*2+(r()-.5)*.3]);
          paths.push({d:smooth(p2),dl:dl,dur:dur*.55});dl+=dur*.5;
        });
      }else if(it.type==='circle'){
        var bq=it.t.getBoundingClientRect();
        if(bq.width>6){
          var cw=bq.width,ch=bq.height,cx=bq.left-hr.left+cw/2,cy=bq.top-hr.top+ch/2;
          var hw=cw/2+3,hh=ch/2+1.5,rc=Math.min(11,hh,hw),A=hw-rc,Bv=hh-rc,qa=Math.PI/2*rc;
          var seg=[2*A,qa,2*Bv,qa,2*A,qa,2*Bv,qa],Lp=0,ki;
          for(ki=0;ki<8;ki++)Lp+=seg[ki];
          var pos=function(sx){
            var k=0,t;
            while(k<7&&sx>=seg[k]){sx-=seg[k];k++}
            switch(k){
              case 0:return [cx-A+sx,cy-hh,0,-1];
              case 1:t=-Math.PI/2+sx/rc;return [cx+A+rc*Math.cos(t),cy-Bv+rc*Math.sin(t),Math.cos(t),Math.sin(t)];
              case 2:return [cx+hw,cy-Bv+sx,1,0];
              case 3:t=sx/rc;return [cx+A+rc*Math.cos(t),cy+Bv+rc*Math.sin(t),Math.cos(t),Math.sin(t)];
              case 4:return [cx+A-sx,cy+hh,0,1];
              case 5:t=Math.PI/2+sx/rc;return [cx-A+rc*Math.cos(t),cy+Bv+rc*Math.sin(t),Math.cos(t),Math.sin(t)];
              case 6:return [cx-hw,cy+Bv-sx,-1,0];
              default:t=Math.PI+sx/rc;return [cx-A+rc*Math.cos(t),cy-Bv+rc*Math.sin(t),Math.cos(t),Math.sin(t)];
            }
          };
          var ph=r()*6.28,tilt=-.006+r()*.005,ov=Math.min(26,Math.max(14,A*.25+8)),tot=Lp+ov,steps=Math.max(28,Math.round(tot/10)),pts=[],sI,P;
          for(j=0;j<=steps;j++){
            sI=tot*j/steps;P=pos(sI%Lp);
            var tp=Math.max(0,Math.min(1,sI/60,(Lp-sI)/60)),dt=Math.max(0,Math.min(1,(sI-.72*Lp)/(.28*Lp)));
            var off=(.5*Math.sin(sI*.021+ph)+.3*Math.sin(sI*.047))*tp+.8*dt*dt*(3-2*dt);
            pts.push([P[0]+P[2]*off,P[1]+P[3]*off+(P[0]-cx)*tilt]);
          }
          paths.push({d:smooth(pts),dl:dl,dur:Math.min(1.3,.7+cw/900)});
        }
      }else if(it.type==='feature'){
        var card=it.t.querySelector('.rcard'),note=it.t.querySelector('.rnote');
        if(card){
          var cb=card.getBoundingClientRect();
          if(cb.width>10){
            var fcx=cb.left-hr.left+cb.width/2,fcy=cb.top-hr.top+cb.height/2;
            paths.push({d:smooth(roundLoop(fcx,fcy,cb.width,cb.height,14,14,34,r)),dl:.5,dur:1.4});
            if(note){
              var nb=note.getBoundingClientRect();
              var sx=nb.left-hr.left+Math.min(30,nb.width*.18),sy=nb.bottom-hr.top+4,tx=fcx+cb.width*.1,ty=fcy-cb.height/2-18;
              var ap2=[[sx,sy],[sx+2,sy+9],[(sx+tx)/2,(sy+ty)/2+4],[tx-6,ty-8],[tx,ty]];
              paths.push({d:smooth(ap2),dl:2.5,dur:.6});
              var ag=Math.atan2(ty-ap2[3][1],tx-ap2[3][0]);
              [.55,-.55].forEach(function(da,kk){var aa=ag+Math.PI+da;paths.push({d:smooth([[tx+Math.cos(aa)*11,ty+Math.sin(aa)*11],[tx,ty]]),dl:3.05+kk*.1,dur:.22})});
            }
          }
        }
      }else if(it.type==='harrow'){
        var hd=it.t.querySelector('h2'),nt=it.t.querySelector('.rnote');
        if(hd&&nt&&(window.innerWidth||1200)>900){
          var nb2=nt.getBoundingClientRect();
          if(nb2.width>0){
            var rg2=d.createRange();rg2.selectNodeContents(hd);var tr2=rg2.getBoundingClientRect();
            var sx2=tr2.right-hr.left+18,sy2=tr2.top+tr2.height*.5-hr.top,ex2=nb2.left-hr.left-16,ey2=nb2.top+nb2.height*.5-hr.top;
            if(ex2>sx2+40){
              var hp=[[sx2,sy2],[sx2+34,sy2+6],[(sx2+ex2)/2+10,(sy2+ey2)/2-6],[ex2-40,ey2-8],[ex2,ey2]];
              paths.push({d:smooth(hp),dl:.5,dur:1.0});
              var ha=Math.atan2(ey2-hp[3][1],ex2-hp[3][0]);
              [.5,-.5].forEach(function(da,kk){var aa=ha+Math.PI+da;paths.push({d:smooth([[ex2+Math.cos(aa)*11,ey2+Math.sin(aa)*11],[ex2,ey2]]),dl:1.45+kk*.1,dur:.22})});
            }
          }
        }
      }else if(it.type==='ihead'){
        var hh3=it.t.querySelector('h2'),nn=it.t.querySelector('.inote');
        if(hh3){
          var rg3=d.createRange();rg3.selectNodeContents(hh3);var tr3=rg3.getBoundingClientRect();
          if(tr3.width>0){
            var ccx=tr3.left-hr.left+tr3.width/2,ccy=tr3.top-hr.top+tr3.height/2,lw=tr3.width,lh=tr3.height*.82;
            var fsz=parseFloat(getComputedStyle(hh3).fontSize)||60,uy=ccy+fsz*.36+10,ux0=ccx-lw/2-6,ux1=ccx+lw/2+6;
            paths.push({d:smooth([[ux0,uy+.4],[(ux0+ux1)/2,uy-.2],[ux1,uy+.2]]),dl:.2,dur:.7});
            paths.push({d:smooth([[ux1-lw*.08,uy+5.5],[(ux0+ux1)/2,uy+5],[ux0+lw*.14,uy+5.4]]),dl:.85,dur:.45});
            if(nn){
              var nb3=nn.getBoundingClientRect(),S3,E3,side=(nb3.left-hr.left)>(ccx+lw/2+20);
              if(side){S3=[ux1+8,uy];E3=[nb3.left-hr.left-16,nb3.top-hr.top+Math.min(26,nb3.height*.35)]}
              else{S3=[ccx,uy+14];E3=[nb3.left-hr.left+nb3.width/2,nb3.top-hr.top-14]}
              var dx3=E3[0]-S3[0],dy3=E3[1]-S3[1];
              var ap3=[S3,[S3[0]+dx3*.3,S3[1]+dy3*.12-5],[S3[0]+dx3*.65,S3[1]+dy3*.62+4],[E3[0]-dx3*.1,E3[1]-dy3*.08],E3];
              paths.push({d:smooth(ap3),dl:1.2,dur:.6});
              var ag3=Math.atan2(E3[1]-ap3[3][1],E3[0]-ap3[3][0]);
              [.5,-.5].forEach(function(da,kk){var aa=ag3+Math.PI+da;paths.push({d:smooth([[E3[0]+Math.cos(aa)*11,E3[1]+Math.sin(aa)*11],[E3[0],E3[1]]]),dl:1.75+kk*.1,dur:.22})});
            }
          }
        }
      }else if(it.type==='bang'){
        var padL=parseFloat(getComputedStyle(host).paddingLeft)||0,bx,bh;
        if(padL>=36){bx=padL*.42;bh=Math.min(88,Hd*.6)}else{bx=-12;bh=Math.min(58,Hd*.5)}
        var by=8;
        paths.push({d:smooth([[bx-2.5,by],[bx-1.2,by+bh*.25],[bx,by+bh*.5],[bx+.8,by+bh*.7]]),dl:dl,dur:.7,cls:'hv'});
        paths.push({d:smooth([[bx-.2,by+2],[bx+1,by+bh*.3],[bx+1.8,by+bh*.55],[bx+2.2,by+bh*.7]]),dl:dl+.12,dur:.6,cls:'hv'});
        dots.push({cx:bx+2.4,cy:by+bh*.93,dl:dl+.85});
      }else if(it.type==='edit'){
        var prev=host.previousElementSibling,pr=null;
        if(prev){var rg=d.createRange();rg.selectNodeContents(prev);var rl=rg.getClientRects();pr=rl[rl.length-1]}
        var ap=[];
        if(pr){
          var xS=pr.right-hr.left+8,yS=pr.top+pr.height/2-hr.top;
          if(xS>Wd-34){xS=pr.right-hr.left-12;yS=pr.bottom-hr.top+3}
          var xa=Math.max(10,Math.min(46,xS-70)),yg=-27;
          ap.push([xS,yS],[xS+16,yS+5],[xS+24,Math.max(yS+16,-48)],[xS+12,-33]);
          for(var xx=xS-34;xx>xa+56;xx-=44)ap.push([xx,yg+(r()-.5)*3]);
          ap.push([xa+30,yg+2],[xa+12,-17],[xa+2,-7]);
        }else{
          ap.push([2,-46],[8,-62],[30,-66],[54,-56],[62,-34],[60,-8]);
        }
        var E=ap[ap.length-1],Pv=ap[ap.length-2],ang=Math.atan2(E[1]-Pv[1],E[0]-Pv[0]);
        paths.push({d:smooth(ap),dl:dl,dur:.95});
        [.5,-.5].forEach(function(da,k){
          var aa=ang+Math.PI+da,hl=11+r()*2;
          paths.push({d:smooth([[E[0]+Math.cos(aa)*hl,E[1]+Math.sin(aa)*hl],[E[0],E[1]]]),dl:dl+.9+k*.1,dur:.22});
        });
      }
      var spanEnd=0;
      paths.forEach(function(p){spanEnd=Math.max(spanEnd,p.dl+p.dur)});
      dots.forEach(function(p){spanEnd=Math.max(spanEnd,p.dl+.25)});
      if(it.type==='edit')spanEnd=Math.max(spanEnd,.75+it.t.querySelectorAll('.w').length*.1+.5);
      if(it.type==='ihead')spanEnd=Math.max(spanEnd,1.9+it.t.querySelectorAll('.inote .w').length*.1+.5);
      it.span=spanEnd;
      var svg=el('svg',{'class':'ann-svg'+(it.on?' in still':''),'aria-hidden':'true'});
      svg.style.cssText='position:absolute;left:0;top:0;width:'+Wd+'px;height:'+Hd+'px;max-width:none;overflow:visible;pointer-events:none';
      paths.forEach(function(p){el('path',{d:p.d,pathLength:1,'class':'d'+(p.cls?' '+p.cls:''),style:'--dl:'+f(p.dl)+'s;--t:'+f(p.dur)+'s'},svg)});
      dots.forEach(function(p){el('circle',{cx:f(p.cx),cy:f(p.cy),r:2.7,'class':'dot',style:'--dl:'+f(p.dl)+'s'},svg)});
      host.appendChild(svg);it.svg=svg;
    });
  }

  var started=false,didStart=false,lastW=0,timer=0,io=null;

  /* запуск анимации одной пометки: линии уже нарисованы, исходное состояние зафиксировано */
  function play(it,off){
    if(it.on||!it.svg)return;
    it.on=true;
    if(off==null){
      var rvA=it.t.closest?it.t.closest('.rv'):null;
      off=(rvA&&!rvA.classList.contains('in'))?.8:.1;
    }
    var words=(it.type==='edit'||it.type==='feature'||it.type==='ihead');
    it.svg.style.setProperty('--off',f(off)+'s');
    if(words)it.t.style.setProperty('--off',f(off)+'s');
    (function(sv,tt){
      sv.getBoundingClientRect();
      requestAnimationFrame(function(){requestAnimationFrame(function(){
        sv.classList.add('in');
        if(words)tt.classList.add('in');
      })});
    })(it.svg,it.t);
  }
  /* запускаем всё, что уже попало в видимую область */
  function settle(){
    items.forEach(function(it){if(it.vis&&!it.on&&it.svg)play(it,null)});
  }
  if(js&&'IntersectionObserver' in window){
    io=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting)return;
        items.forEach(function(it){
          if(it.t!==e.target)return;
          it.vis=true;io.unobserve(e.target);
          if(started&&it.svg)play(it,null);
        });
      });
    },{threshold:.2,rootMargin:'0px 0px -2% 0px'});
    items.forEach(function(it){io.observe(it.t)});
  }else{
    items.forEach(function(it){it.on=true});
  }
  function rebuild(force){
    if(!force&&started&&window.innerWidth===lastW)return;
    clearTimeout(timer);
    timer=setTimeout(function(){
      if(!force&&started&&window.innerWidth===lastW)return;
      try{lastW=window.innerWidth;build();if(started)settle()}catch(e){}
    },120);
  }
  /* при заходе на страницу: пометки первого блока по очереди, после появления текста */
  function auto(){
    started=true;
    if(!js)return;
    var first=d.querySelector('main > section'),vh=window.innerHeight||800,off=.3;
    if(first){
      var rv0=first.querySelector('.rv');
      if(rv0&&!rv0.classList.contains('in'))off=1.1;
      items.forEach(function(it){
        if(it.on||!it.svg||!first.contains(it.t))return;
        if(!it.vis&&it.t.getBoundingClientRect().top>vh*.92)return;
        it.vis=true;
        if(io)io.unobserve(it.t);
        play(it,off);off+=(it.span||1)+.15;
      });
    }
    settle();
  }
  function start(){
    if(didStart)return;didStart=true;
    try{lastW=window.innerWidth;build();auto()}catch(e){started=true}
  }
  function ready(){
    if(d.fonts&&d.fonts.ready){
      var tm=setTimeout(start,1500);
      d.fonts.ready.then(function(){clearTimeout(tm);start()});
      if(d.fonts.addEventListener)d.fonts.addEventListener('loadingdone',function(){if(didStart)rebuild(true)});
    }else start();
  }
  if(d.readyState==='complete')ready();else window.addEventListener('load',ready);
  window.addEventListener('resize',function(){rebuild(false)});
  if(window.ResizeObserver)new ResizeObserver(function(){rebuild(false)}).observe(d.body);
  /* возврат на страницу кнопкой «назад»: показываем анимацию заново */
  window.addEventListener('pageshow',function(e){
    if(!e.persisted)return;
    items.forEach(function(it){
      it.on=false;it.vis=false;
      if(it.type==='edit'||it.type==='feature'||it.type==='ihead')it.t.classList.remove('in');
      if(io)io.observe(it.t);
    });
    try{lastW=window.innerWidth;build();auto()}catch(x){}
  });
})();

(function(){
  var m=document.getElementById('menu');if(!m)return;
  var b=m.querySelector('.menu-btn');
  function set(o){m.classList.toggle('open',o);b.setAttribute('aria-expanded',o?'true':'false')}
  b.addEventListener('click',function(e){e.stopPropagation();set(!m.classList.contains('open'))});
  m.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('a'))set(false)});
  document.addEventListener('click',function(e){if(!m.contains(e.target))set(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')set(false)});
})();
/* Отключаем овал и лишние отступы в тексте на странице заявки */
body.inner [data-ann="circle"] {
  display: inline !important;
  margin: 0 !important;
}

/* Прячем SVG-овал, если скрипт уже успел его нарисовать */
[data-ann="circle"] .ann-svg,
[data-ann="circle"] > svg {
  display: none !important;
}

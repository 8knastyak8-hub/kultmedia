/* личный кабинет: форма входа/регистрации и боковое меню */
(function(){
  var d=document,auth=d.getElementById('auth'),panels=d.getElementById('panels'),side=d.getElementById('cab-side');
  if(!auth||!panels)return;
  var form=d.getElementById('auth-form'),tabReg=d.getElementById('tab-reg'),tabLogin=d.getElementById('tab-login'),submit=d.getElementById('auth-submit'),logout=d.getElementById('logout'),links=[].slice.call(side.querySelectorAll('a[data-p]'));
  var mode='reg',KEY='kult-auth';
  function authed(){try{return sessionStorage.getItem(KEY)==='1'}catch(e){return window.__kultAuth===true}}
  function setAuthed(v){try{if(v)sessionStorage.setItem(KEY,'1');else sessionStorage.removeItem(KEY)}catch(e){window.__kultAuth=v}}
  function setMode(m){
    mode=m;
    tabReg.setAttribute('aria-selected',m==='reg'?'true':'false');
    tabLogin.setAttribute('aria-selected',m==='login'?'true':'false');
    submit.textContent=m==='reg'?'Зарегистрироваться':'Войти';
    [].forEach.call(form.querySelectorAll('[data-only="reg"]'),function(e){e.hidden=m!=='reg';var i=e.querySelector('input');if(i)i.required=(m==='reg')});
    var pw=form.querySelector('input[name="pw"]');if(pw)pw.setAttribute('autocomplete',m==='reg'?'new-password':'current-password');
  }
  function panelFromHash(){var h=(location.hash||'').replace('#','');return ['requests','subscriptions','purchases'].indexOf(h)>-1?h:null}
  function select(id){
    [].forEach.call(panels.querySelectorAll('.panel'),function(p){p.hidden=p.id!=='p-'+id});
    links.forEach(function(a){if(a.getAttribute('data-p')===id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
  }
  function render(){
    var a=authed();
    auth.hidden=a;panels.hidden=!a;logout.hidden=!a;
    side.classList.toggle('locked',!a);
    if(a)select(panelFromHash()||'requests');
  }
  tabReg.addEventListener('click',function(){setMode('reg')});
  tabLogin.addEventListener('click',function(){setMode('login')});
  form.addEventListener('submit',function(e){
    e.preventDefault();
    if(!form.checkValidity()){form.reportValidity();return}
    setAuthed(true);form.reset();render();
  });
  logout.addEventListener('click',function(){setAuthed(false);setMode('reg');render()});
  links.forEach(function(a){
    a.addEventListener('click',function(e){
      if(!authed()){e.preventDefault();var i=form.querySelector('input');if(i)i.focus();return}
      e.preventDefault();var id=a.getAttribute('data-p');select(id);
      if(history.replaceState)history.replaceState(null,'','#'+id);
    });
  });
  window.addEventListener('hashchange',function(){
    var h=(location.hash||'').replace('#','');
    if(!authed()){if(h==='login')setMode('login');if(h==='register')setMode('reg')}
    else{var p=panelFromHash();if(p)select(p)}
  });
  var h0=(location.hash||'').replace('#','');
  setMode(h0==='login'?'login':'reg');
  render();
})();

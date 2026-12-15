/* Личный кабинет: Firebase Auth + заявки из Firestore */
(function(){
  var d = document;
  var authBox = d.getElementById('auth');
  var panels = d.getElementById('panels');
  var side = d.getElementById('cab-side');
  if (!authBox || !panels) return;

  var form = d.getElementById('auth-form');
  var tabReg = d.getElementById('tab-reg');
  var tabLogin = d.getElementById('tab-login');
  var submit = d.getElementById('auth-submit');
  var logout = d.getElementById('logout');
  var links = [].slice.call(side.querySelectorAll('a[data-p]'));
  var mode = 'reg';

  if (!firebase.apps.length) firebase.initializeApp(window.KULT_FIREBASE_CONFIG);
  var auth = firebase.auth();
  var db = firebase.firestore();

  function setMode(m){
    mode = m;
    tabReg.setAttribute('aria-selected', m === 'reg' ? 'true' : 'false');
    tabLogin.setAttribute('aria-selected', m === 'login' ? 'true' : 'false');
    submit.textContent = m === 'reg' ? 'Зарегистрироваться' : 'Войти';
    [].forEach.call(form.querySelectorAll('[data-only="reg"]'), function(e){
      e.hidden = m !== 'reg';
      var i = e.querySelector('input'); if (i) i.required = (m === 'reg');
    });
    var pw = form.querySelector('input[name="pw"]');
    if (pw) pw.setAttribute('autocomplete', m === 'reg' ? 'new-password' : 'current-password');
  }

  function panelFromHash(){
    var h = (location.hash || '').replace('#', '');
    return ['requests','subscriptions','purchases'].indexOf(h) > -1 ? h : null;
  }

  function select(id){
    [].forEach.call(panels.querySelectorAll('.panel'), function(p){
      p.hidden = p.id !== 'p-' + id;
    });
    links.forEach(function(a){
      if (a.getAttribute('data-p') === id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  function renderRequests(list){
    var box = d.getElementById('req-list');
    if (!box) return;
    if (!list.length){
      box.innerHTML = '<div class="empty"><span class="st">Пока пусто</span><p>Здесь появятся ваши заявки и их статусы.</p><a class="go" href="apply.html">Подать заявку</a></div>';
      return;
    }
    box.innerHTML = list.map(function(r){
      var cls = r.status === 'Принято' ? 'st-ok' : (r.status === 'Отказ' ? 'st-no' : 'st-wait');
      var canRevoke = (r.status === 'На рассмотрении');
      return '<div class="req-card" style="display:flex;flex-direction:column;gap:10px;border:1px solid var(--line2);padding:20px 24px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:16px;flex-wrap:wrap;">' +
          '<div class="req-title" style="font-family:var(--head);font-size:clamp(22px,2.6vw,28px);line-height:1.2;">' + (r.title || 'Без названия') + '</div>' +
          '<div class="req-status ' + cls + '" style="font-family:var(--script);font-size:clamp(22px,2.4vw,28px);line-height:1;white-space:nowrap;">' + (r.status || '') + '</div>' +
        '</div>' +
        '<div class="req-meta" style="display:flex;align-items:baseline;gap:8px 16px;font-size:15px;color:var(--ph);line-height:1.2;">' +
          (r.genre ? '<span class="req-genre" style="text-transform:uppercase;letter-spacing:.08em;font-size:15px;">' + r.genre + '</span>' : '') +
          (r.city ? '<span class="req-city" style="font-size:15px;">' + r.city + '</span>' : '') +
          (r.author ? '<span class="req-author" style="font-size:15px;">' + r.author + '</span>' : '') +
        '</div>' +
        (canRevoke ? '<button class="req-revoke" type="button" data-id="' + r.id + '" style="align-self:flex-start;font:inherit;font-size:15px;color:var(--accent);background:none;border:1px solid var(--accent);padding:6px 14px;cursor:pointer;">Отозвать</button>' : '') +
      '</div>';
    }).join('');

    [].forEach.call(box.querySelectorAll('.req-revoke'), function(btn){
      btn.addEventListener('click', function(){
        var id = btn.getAttribute('data-id');
        if (confirm('Отозвать эту заявку? Она будет удалена.')){
          db.collection('requests').doc(id).delete()
            .then(function(){
              var user = auth.currentUser;
              if (user) loadRequests(user);
            })
            .catch(function(err){ alert('Ошибка: ' + err.message); });
        }
      });
    });
  }

  function loadRequests(user){
    db.collection('requests')
      .where('email', '==', user.email)
      .get()
      .then(function(snap){
        var list = snap.docs.map(function(d){ var data = d.data(); data.id = d.id; return data; });
        list.sort(function(a, b){
          var ta = a.createdAt && a.createdAt.toMillis ? a.createdAt.toMillis() : 0;
          var tb = b.createdAt && b.createdAt.toMillis ? b.createdAt.toMillis() : 0;
          return tb - ta;
        });
        renderRequests(list);
      })
      .catch(function(err){
        var box = d.getElementById('req-list');
        if (box) box.innerHTML = '<div class="empty"><p>Ошибка загрузки: ' + err.message + '</p></div>';
      });
  }

  tabReg.addEventListener('click', function(){ setMode('reg'); });
  tabLogin.addEventListener('click', function(){ setMode('login'); });

  form.addEventListener('submit', function(e){
    e.preventDefault();
    if (!form.checkValidity()){ form.reportValidity(); return; }
    var name = (form.elements['name'] || {}).value || '';
    var email = form.elements['email'].value.trim();
    var pw = form.elements['pw'].value;
    if (mode === 'reg'){
      auth.createUserWithEmailAndPassword(email, pw)
        .then(function(cred){ return cred.user.updateProfile({ displayName: name.trim() }); })
        .then(function(){ form.reset(); })
        .catch(function(err){ alert('Ошибка: ' + err.message); });
    } else {
      auth.signInWithEmailAndPassword(email, pw)
        .then(function(){ form.reset(); })
        .catch(function(){ alert('Неверный email или пароль'); });
    }
  });

  logout.addEventListener('click', function(){ auth.signOut(); });

  links.forEach(function(a){
    a.addEventListener('click', function(e){
      if (!auth.currentUser){ e.preventDefault(); var i = form.querySelector('input'); if (i) i.focus(); return; }
      e.preventDefault();
      var id = a.getAttribute('data-p');
      select(id);
      if (history.replaceState) history.replaceState(null, '', '#' + id);
    });
  });

  auth.onAuthStateChanged(function(user){
    if (user){
      authBox.hidden = true;
      panels.hidden = false;
      logout.hidden = false;
      side.classList.remove('locked');
      select(panelFromHash() || 'requests');
      loadRequests(user);
    } else {
      authBox.hidden = false;
      panels.hidden = true;
      logout.hidden = true;
      side.classList.add('locked');
      setMode((location.hash || '').replace('#','') === 'login' ? 'login' : 'reg');
    }
  });

  setMode('reg');
})();

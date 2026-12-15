/* Админка: Firebase Auth + все заявки и заказы из Firestore */
(function(){
  var d = document;
  var loginForm = d.getElementById('admin-login');
  var panel = d.getElementById('admin-panel');
  var lead = d.getElementById('admin-lead');
  var outBtn = d.getElementById('admin-out');
  if (!loginForm) return;

  if (!firebase.apps.length) firebase.initializeApp(window.KULT_FIREBASE_CONFIG);
  var auth = firebase.auth();
  var db = firebase.firestore();

  // ВПИШИТЕ СЮДА EMAIL АДМИНА — тот же, что в правилах Firestore
  var ADMIN_EMAIL = 'aak0koreva@yandex.ru';

  function statusClass(s){
    if (s === 'Принято') return 'st-ok';
    if (s === 'Отказ') return 'st-no';
    return 'st-wait';
  }

  function renderReqs(list){
    var box = d.getElementById('admin-reqs');
    if (!list.length){ box.innerHTML = '<div class="empty"><p>Заявок пока нет.</p></div>'; return; }
    box.innerHTML = list.map(function(r){
      var full = r.text || '';
      var preview = full.slice(0, 300) + (full.length > 300 ? '…' : '');
      var hasMore = full.length > 300;
      var cls = statusClass(r.status);
      return '<div class="adm-row">' +
        '<div class="adm-head">' +
          '<div class="adm-title">' + (r.title || 'Без названия') + '</div>' +
          '<div class="adm-status ' + cls + '">' + (r.status || '') + '</div>' +
        '</div>' +
        '<div class="adm-meta">' +
          (r.genre ? '<span>' + r.genre + '</span>' : '') +
          (r.author ? '<span>' + r.author + '</span>' : '') +
          (r.city ? '<span>' + r.city + '</span>' : '') +
          (r.email ? '<span>' + r.email + '</span>' : '') +
        '</div>' +
        '<div class="adm-text" data-full="' + full.replace(/"/g, '&quot;') + '">' + (preview || '—') + '</div>' +
        '<div class="adm-actions">' +
          '<select class="adm-sel" data-id="' + r.id + '">' +
            ['Принято','На рассмотрении','Отказ'].map(function(s){
              return '<option' + (s === r.status ? ' selected' : '') + '>' + s + '</option>';
            }).join('') +
          '</select>' +
          (hasMore ? '<button class="adm-more" type="button">Показать текст</button>' : '') +
          '<button class="adm-del" type="button" data-id="' + r.id + '">Удалить</button>' +
        '</div>' +
      '</div>';
    }).join('');

    [].forEach.call(box.querySelectorAll('.adm-sel'), function(sel){
      sel.addEventListener('change', function(){
        var id = sel.getAttribute('data-id');
        db.collection('requests').doc(id).update({ status: sel.value })
          .then(function(){ loadAll(); })
          .catch(function(err){ alert('Ошибка: ' + err.message); });
      });
    });

    [].forEach.call(box.querySelectorAll('.adm-del'), function(btn){
      btn.addEventListener('click', function(){
        var id = btn.getAttribute('data-id');
        if (confirm('Удалить эту заявку?')){
          db.collection('requests').doc(id).delete()
            .then(function(){ loadAll(); })
            .catch(function(err){ alert('Ошибка: ' + err.message); });
        }
      });
    });

    [].forEach.call(box.querySelectorAll('.adm-more'), function(btn){
      btn.addEventListener('click', function(){
        var row = btn.closest('.adm-row');
        var textEl = row.querySelector('.adm-text');
        if (!textEl) return;
        if (btn.textContent === 'Показать текст'){
          textEl.textContent = textEl.getAttribute('data-full');
          textEl.style.maxHeight = 'none';
          btn.textContent = 'Свернуть';
        } else {
          textEl.textContent = textEl.textContent.slice(0, 300) + '…';
          textEl.style.maxHeight = '120px';
          btn.textContent = 'Показать текст';
        }
      });
    });
  }

    [].forEach.call(box.querySelectorAll('.adm-more'), function(btn){
      btn.addEventListener('click', function(){
        var row = btn.closest('.adm-row');
        var textEl = row.querySelector('.adm-text');
        if (!textEl) return;
        if (btn.textContent === 'Показать текст'){
          textEl.textContent = textEl.getAttribute('data-full');
          textEl.style.maxHeight = 'none';
          btn.textContent = 'Свернуть';
        } else {
          textEl.textContent = textEl.textContent.slice(0, 300) + '…';
          textEl.style.maxHeight = '120px';
          btn.textContent = 'Показать текст';
        }
      });
    });
  }

  [].forEach.call(box.querySelectorAll('.adm-del'), function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-id');
      if (confirm('Удалить эту заявку?')){
        db.collection('requests').doc(id).delete()
          .then(function(){ loadAll(); })
          .catch(function(err){ alert('Ошибка: ' + err.message); });
      }
    });
  });

  [].forEach.call(box.querySelectorAll('.adm-more'), function(btn){
    btn.addEventListener('click', function(){
      var row = btn.closest('.adm-row');
      var textEl = row.querySelector('.adm-text');
      if (!textEl) return;
      if (btn.textContent === 'Показать текст'){
        textEl.textContent = textEl.getAttribute('data-full');
        textEl.style.maxHeight = 'none';
        btn.textContent = 'Свернуть';
      } else {
        textEl.textContent = textEl.textContent.slice(0, 300) + '…';
        textEl.style.maxHeight = '120px';
        btn.textContent = 'Показать текст';
      }
    });
  });
}

  function renderOrders(list){
    var box = d.getElementById('admin-orders');
    if (!list.length){ box.innerHTML = '<div class="empty"><p>Заказов пока нет.</p></div>'; return; }
    box.innerHTML = list.map(function(o){
      return '<div class="adm-row"><div><b>Заказ</b> · ' + (o.name || '') + ' (' + (o.email || '') + ')</div></div>';
    }).join('');
  }

  function loadAll(){
    db.collection('requests').get().then(function(snap){
      var list = snap.docs.map(function(doc){
        var data = doc.data(); data.id = doc.id; return data;
      });
      list.sort(function(a, b){
        var ta = a.createdAt && a.createdAt.toMillis ? a.createdAt.toMillis() : 0;
        var tb = b.createdAt && b.createdAt.toMillis ? b.createdAt.toMillis() : 0;
        return tb - ta;
      });
      renderReqs(list);
    }).catch(function(err){
      d.getElementById('admin-reqs').innerHTML = '<div class="empty"><p>Ошибка: ' + err.message + '</p></div>';
    });

    db.collection('orders').get().then(function(snap){
      renderOrders(snap.docs.map(function(doc){ return doc.data(); }));
    }).catch(function(){});
  }

  loginForm.addEventListener('submit', function(e){
    e.preventDefault();
    if (!loginForm.checkValidity()){ loginForm.reportValidity(); return; }
    var email = d.getElementById('admin-email').value.trim();
    var pw = d.getElementById('admin-pw').value;
    auth.signInWithEmailAndPassword(email, pw)
      .then(function(){ loginForm.reset(); })
      .catch(function(){ alert('Неверный email или пароль'); });
  });

  outBtn.addEventListener('click', function(){ auth.signOut(); });

  auth.onAuthStateChanged(function(user){
    if (user && user.email === ADMIN_EMAIL){
      loginForm.hidden = true;
      lead.hidden = true;
      panel.hidden = false;
      loadAll();
    } else {
      loginForm.hidden = false;
      lead.hidden = false;
      panel.hidden = true;
      if (user) alert('Этот аккаунт не является администратором.');
    }
  });
})();

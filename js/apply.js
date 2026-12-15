(function(){
  var d = document, K = window.kultDialog;
  var dlg = d.getElementById('apply-dlg');
  var openBtn = d.getElementById('open-apply');
  if (!K || !dlg || !openBtn) return;

  var api = K(dlg, openBtn);

  if (!firebase.apps.length) firebase.initializeApp(window.KULT_FIREBASE_CONFIG);
  var auth = firebase.auth();
  var db = firebase.firestore();

  var authBox = d.getElementById('apply-auth');
  var formBox = d.getElementById('ap-form');
  var okBox = d.getElementById('ap-ok');
  var authForm = d.getElementById('ap-auth-form');
  var tabReg = d.getElementById('ap-tab-reg');
  var tabLogin = d.getElementById('ap-tab-login');
  var authSubmit = d.getElementById('ap-auth-submit');
  var mode = 'reg';
  var apText = d.getElementById('ap-text');
var apCount = d.getElementById('ap-count');
if (apText && apCount) {
  apText.addEventListener('input', function(){
    var len = apText.value.length;
    apCount.textContent = len.toLocaleString('ru-RU') + ' / 15 000';
    apCount.style.color = len > 15000 ? '#b3261e' : '';
  });
}

  function setMode(m){
    mode = m;
    tabReg.setAttribute('aria-selected', m === 'reg' ? 'true' : 'false');
    tabLogin.setAttribute('aria-selected', m === 'login' ? 'true' : 'false');
    authSubmit.textContent = m === 'reg' ? 'Зарегистрироваться' : 'Войти';
    [].forEach.call(authForm.querySelectorAll('[data-only="reg"]'), function(e){
      e.hidden = m !== 'reg';
      var i = e.querySelector('input'); if (i) i.required = (m === 'reg');
    });
  }
  tabReg.addEventListener('click', function(){ setMode('reg'); });
  tabLogin.addEventListener('click', function(){ setMode('login'); });

  function showAuth(){ authBox.hidden = false; formBox.hidden = true; okBox.hidden = true; }
  function showForm(){ authBox.hidden = true; formBox.hidden = false; okBox.hidden = true; }
  function showOk(){ authBox.hidden = true; formBox.hidden = true; okBox.hidden = false; }

  authForm.addEventListener('submit', function(e){
    e.preventDefault();
    if (!authForm.checkValidity()){ authForm.reportValidity(); return; }
    var name = (authForm.elements['name'] || {}).value || '';
    var email = authForm.elements['email'].value.trim();
    var pw = authForm.elements['pw'].value;
    if (mode === 'reg'){
      auth.createUserWithEmailAndPassword(email, pw)
        .then(function(cred){
          return cred.user.updateProfile({ displayName: name.trim() });
        })
        .then(function(){ authForm.reset(); showForm(); })
        .catch(function(err){ alert('Ошибка: ' + err.message); });
    } else {
      auth.signInWithEmailAndPassword(email, pw)
        .then(function(){ authForm.reset(); showForm(); })
        .catch(function(){ alert('Неверный email или пароль'); });
    }
  });

  formBox.addEventListener('submit', function(e){
    e.preventDefault();
    if (!formBox.checkValidity()){ formBox.reportValidity(); return; }
    var user = auth.currentUser;
    if (!user){ showAuth(); return; }
    var fileInput = formBox.elements['file'];
    var fileName = fileInput && fileInput.files[0] ? fileInput.files[0].name : '';
formBox.addEventListener('submit', function(e){
  e.preventDefault();
  if (!formBox.checkValidity()){ formBox.reportValidity(); return; }
  var user = auth.currentUser;
  if (!user){ showAuth(); return; }

  var textVal = (formBox.elements['text'] || {}).value || '';
  if (textVal.length > 15000){
    alert('Текст превышает 15 000 знаков. Сократите его.');
    return;
  }

  db.collection('requests').add({
    email: user.email,
    author: user.displayName || '',
    city: (formBox.elements['city'] || {}).value || '',
    about: (formBox.elements['about'] || {}).value || '',
    title: formBox.elements['title'].value.trim(),
    genre: formBox.elements['genre'].value,
    text: textVal,
    status: 'На рассмотрении',
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  })
  .then(function(){ formBox.reset(); if (apCount) apCount.textContent = '0 / 15 000'; showOk(); })
  .catch(function(err){ alert('Ошибка: ' + err.message); });
});

  auth.onAuthStateChanged(function(user){
    if (user){ showForm(); } else { showAuth(); }
  });

  dlg.addEventListener('close', function(){
    authForm.reset();
    formBox.reset();
    if (auth.currentUser) {
      showForm();
    } else {
      showAuth();
      setMode('reg');
    }
  });
})();

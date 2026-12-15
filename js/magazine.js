/* страница «Журнал»: кнопка «Купить» открывает окно заказа */
(function(){
  var d = document, K = window.kultDialog;
  var dlg = d.getElementById('order-dlg');
  var buy = d.getElementById('buy-btn');
  if (!K || !dlg || !buy) return;

  var api = K(dlg, buy); // навешивает open на buy и data-close на кнопки внутри диалога

  var form = d.getElementById('order'), ok = d.getElementById('order-ok'),
      title = d.getElementById('order-title'), sub = d.getElementById('order-sub');
  if (!form || !ok) return;

  form.addEventListener('submit', function(e){
    e.preventDefault();
    if (!form.checkValidity()){ form.reportValidity(); return; }
    form.hidden = true; form.reset(); ok.hidden = false;
    title.textContent = 'Заказ принят'; sub.hidden = true;
  });

  dlg.addEventListener('close', function(){
    form.hidden = false; ok.hidden = true;
    title.textContent = 'Оформление заказа'; sub.hidden = false;
  });
})();

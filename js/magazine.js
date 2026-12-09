/* страница «Журнал»: обложка и кнопка «Купить» открывают окно заказа */
(function(){
  var d=document,K=window.kultDialog,dlg=d.getElementById('order-dlg');
  if(!K||!dlg)return;

  var cover=d.getElementById('cover-btn');
  var buy=d.getElementById('buy-btn');

  /* подключаем оба «открывателя» к одному диалогу */
  var api=K(dlg,cover||buy); // регистрирует data-close и backdrop, возвращает {open,close}
  if(cover)cover.addEventListener('click',api.open);
  if(buy)buy.addEventListener('click',api.open);

  var form=d.getElementById('order'),ok=d.getElementById('order-ok'),
      title=d.getElementById('order-title'),sub=d.getElementById('order-sub');

  form.addEventListener('submit',function(e){
    e.preventDefault();
    if(!form.checkValidity()){form.reportValidity();return}
    form.hidden=true;form.reset();ok.hidden=false;
    title.textContent='Заказ принят';sub.hidden=true;
  });

  dlg.addEventListener('close',function(){
    form.hidden=false;ok.hidden=true;
    title.textContent='Оформление заказа';sub.hidden=false;
  });
})();

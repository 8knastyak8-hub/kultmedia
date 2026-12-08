/* страница «Журнал»: по нажатию на обложку открывается окно заказа */
(function(){
  var d=document,K=window.kultDialog,dlg=d.getElementById('order-dlg'),cover=d.getElementById('cover-btn');
  if(!K||!dlg||!cover)return;
  K(dlg,cover);
  var form=d.getElementById('order'),ok=d.getElementById('order-ok'),title=d.getElementById('order-title'),sub=d.getElementById('order-sub');
  form.addEventListener('submit',function(e){
    e.preventDefault();
    if(!form.checkValidity()){form.reportValidity();return}
    form.hidden=true;form.reset();ok.hidden=false;
    title.textContent='Заказ принят';sub.hidden=true;
  });
  dlg.addEventListener('close',function(){form.hidden=false;ok.hidden=true;title.textContent='Оформление заказа';sub.hidden=false});
})();

(function(){
  function wire(dlg,opener){
    if(!dlg)return null;
    var last=null;
    function open(){last=document.activeElement;if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','')}
    function close(){if(dlg.close)dlg.close();else dlg.removeAttribute('open')}
    if(opener)opener.addEventListener('click',open);
    [].forEach.call(dlg.querySelectorAll('[data-close]'),function(b){b.addEventListener('click',close)});
    dlg.addEventListener('click',function(e){if(e.target===dlg)close()});
    dlg.addEventListener('close',function(){if(last&&last.focus)last.focus()});
    return {open:open,close:close};
  }
  window.kultDialog=wire;
})();

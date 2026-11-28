(function(){
  'use strict';
  function normalize(value){return String(value||'').toLocaleLowerCase().replace(/\s+/g,' ').trim()}
  function enhanceSelect(select){
    if(select.dataset.searchReady||select.multiple||select.size>1)return;
    select.dataset.searchReady='1';
    var wrap=document.createElement('span'),search=document.createElement('input'),status=document.createElement('small');
    wrap.className='searchable-select';search.type='search';search.className='select-search';search.autocomplete='off';
    search.placeholder=select.dataset.searchPlaceholder||'Search options';search.setAttribute('aria-label',search.placeholder);
    status.className='select-search-status';status.setAttribute('aria-live','polite');
    select.parentNode.insertBefore(wrap,select);wrap.append(search,select,status);
    var options=Array.from(select.options);
    function filter(){
      var query=normalize(search.value),visible=0;
      options.forEach(function(option){var show=!query||normalize(option.textContent+' '+(option.dataset.search||'')).includes(query);option.hidden=!show;if(show)visible++});
      status.textContent=query?(visible?visible+' option'+(visible===1?'':'s'):'No matching options'):'';
    }
    search.addEventListener('input',filter);
    search.addEventListener('keydown',function(event){if(event.key==='ArrowDown'){event.preventDefault();select.focus()}else if(event.key==='Escape'&&search.value){event.stopPropagation();search.value='';filter()}});
  }
  function eligible(select){
    if(select.matches('[data-searchable]'))return true;
    var key=(select.name||select.id||'').toLowerCase();
    return select.options.length>=8&&/(customer|waiter|product|item|category|table|floor|vendor|warehouse|payment|user|role|recipe)/.test(key);
  }
  function scan(root){(root.matches&&root.matches('select')?[root]:Array.from(root.querySelectorAll?root.querySelectorAll('select'):[])).forEach(function(select){if(eligible(select))enhanceSelect(select)})}
  scan(document);
  function enhancePassword(input){
    if(input.dataset.visibilityReady)return;input.dataset.visibilityReady='1';
    var wrap=document.createElement('span'),button=document.createElement('button');wrap.className='password-field';input.parentNode.insertBefore(wrap,input);wrap.appendChild(input);
    button.type='button';button.className='password-toggle';button.textContent='◉';button.setAttribute('aria-label','Show password');button.setAttribute('aria-pressed','false');
    button.addEventListener('click',function(){var show=input.type==='password';input.type=show?'text':'password';button.setAttribute('aria-label',show?'Hide password':'Show password');button.setAttribute('aria-pressed',String(show));input.focus()});wrap.appendChild(button);
  }
  function scanPasswords(root){(root.matches&&root.matches('input[type="password"]')?[root]:Array.from(root.querySelectorAll?root.querySelectorAll('input[type="password"]'):[])).forEach(enhancePassword)}
  scanPasswords(document);

  var opener=null,nativeShow=window.HTMLDialogElement&&HTMLDialogElement.prototype.showModal;
  if(nativeShow&&!HTMLDialogElement.prototype.kaanixCoordinated){
    HTMLDialogElement.prototype.showModal=function(){
      document.querySelectorAll('dialog[open]').forEach(function(dialog){if(dialog!==this)dialog.close()},this);
      document.querySelectorAll('.offline-modal.open').forEach(function(modal){modal.classList.remove('open')});
      opener=document.activeElement;nativeShow.call(this);
      var dialog=this;setTimeout(function(){if(!dialog.open||dialog.contains(document.activeElement))return;var target=dialog.querySelector('[autofocus]')||dialog.querySelector('input:not([type="hidden"]),select,textarea')||dialog.querySelector('button');if(target)target.focus()},0);
    };
    HTMLDialogElement.prototype.kaanixCoordinated=true;
  }
  document.addEventListener('click',function(event){
    var close=event.target.closest('[data-close-dialog]');
    if(close){event.preventDefault();var dialog=document.getElementById(close.dataset.closeDialog)||close.closest('dialog');if(dialog&&dialog.open)dialog.close();return}
    var dialog=event.target.closest('dialog[open]');if(dialog&&event.target===dialog)dialog.close();
    var modal=event.target.closest('.offline-modal.open');if(modal&&event.target===modal){modal.classList.remove('open');if(opener&&document.contains(opener))opener.focus()}
  });
  document.addEventListener('close',function(){if(opener&&document.contains(opener)){opener.focus();opener=null}},true);
  document.addEventListener('keydown',function(event){
    if(event.key!=='Escape')return;
    var modal=document.querySelector('.offline-modal.open');
    if(modal){event.preventDefault();modal.classList.remove('open');if(opener&&document.contains(opener))opener.focus()}
  });
  new MutationObserver(function(records){records.forEach(function(record){
    if(record.type==='childList')record.addedNodes.forEach(function(node){if(node.nodeType===1){scan(node);scanPasswords(node)}});
    if(record.type!=='attributes'||!record.target.classList.contains('offline-modal'))return;
    var modal=record.target;if(!modal.classList.contains('open')){if(opener&&document.contains(opener))opener.focus();return}
    document.querySelectorAll('dialog[open]').forEach(function(dialog){dialog.close()});document.querySelectorAll('.offline-modal.open').forEach(function(other){if(other!==modal)other.classList.remove('open')});opener=document.activeElement;var target=modal.querySelector('input,select,textarea')||modal.querySelector('button');if(target)setTimeout(function(){if(modal.classList.contains('open')&&!modal.contains(document.activeElement))target.focus()},0);
  })}).observe(document.body,{attributes:true,childList:true,subtree:true,attributeFilter:['class']});
})();

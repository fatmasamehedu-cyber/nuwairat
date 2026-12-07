/* One shared boy/girl choice for the whole site and the games.
   The choice lives in localStorage "letters-city:gender.v1" (read by the app, adhkar and the game).
   This file also saves it to the signed-in student's account (progress row "pref-gender")
   and applies the saved choice on a new device or after login. Loaded on the site and in game/. */
(function(){
  var K='letters-city:gender.v1',sp=Storage.prototype.setItem,gp=Storage.prototype.getItem;
  function ok(g){return g==='boy'||g==='girl';}
  function local(){try{var g=JSON.parse(gp.call(localStorage,K));return ok(g)?g:'';}catch(e){return '';}}
  function save(g){
    if(!window.LN||!LN.configured())return;
    LN.init().then(function(){
      if(!LN.user)return;
      return LN.saveProgress('pref-gender',{gender:g,completed:false,last_played:new Date().toISOString()});
    }).catch(function(){});
  }
  /* Hook the one key on this site's own localStorage instead of patching Storage.prototype,
     so nothing else on the page (sessionStorage, libraries, other code) sees a changed setItem. */
  try{
    Object.defineProperty(localStorage,'setItem',{configurable:true,writable:true,
      value:function(k,v){
        sp.call(localStorage,k,v);
        if(k===K){try{var g=JSON.parse(v);if(ok(g))save(g);}catch(e){}}
      }});
  }catch(e){}
  function sync(){
    if(!window.LN||!LN.configured())return;
    LN.init().then(function(){
      if(!LN.user)return;
      return LN.loadProgress('pref-gender').then(function(rows){
        var r=rows&&rows[0],sg=r&&r.data&&r.data.gender,lg=local();
        if(ok(sg)&&sg!==lg){sp.call(localStorage,K,JSON.stringify(sg));location.reload();}
        /* no saved choice in the account: keep the device choice local, do not upload it into this account */
      });
    }).catch(function(){});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(sync,300);});
  else setTimeout(sync,300);
})();

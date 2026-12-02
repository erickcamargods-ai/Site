(function(){
  var f=document.getElementById('contato-form'); if(!f) return;
  var st=f.querySelector('.cf-status'), bt=f.querySelector('button[type=submit]');
  function msg(t,erro){st.textContent=t;st.classList.toggle('erro',!!erro)}
  f.addEventListener('submit',function(e){
    e.preventDefault();
    if(!f.checkValidity()){
      var inv=f.querySelector(':invalid'); if(inv) inv.focus();
      msg('Preencha os campos obrigatórios e marque a ciência da política de privacidade.',true); return;
    }
    bt.disabled=true; msg('Enviando…');
    var dados=Object.fromEntries(new FormData(f).entries());
    fetch(f.action,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(dados)})
      .then(function(r){return r.json().then(function(j){return {ok:r.ok&&j.success,j:j}})})
      .then(function(r){
        if(r.ok){f.reset();msg('Mensagem enviada. Obrigado pelo contato: a resposta vem pelo e-mail ou telefone informado.');}
        else msg('Não foi possível enviar agora. Tente de novo em alguns minutos.',true);
      })
      .catch(function(){msg('Não foi possível enviar agora. Verifique a conexão e tente de novo.',true)})
      .finally(function(){bt.disabled=false});
  });
})();

/* rede.js — envio e recebimento das chamadas pelo Firebase Realtime Database.
   Só é usado quando config.js tem a URL do banco preenchida. */
(function(){
  function base(){ return String(window.CHAMADOR_DB || '').trim().replace(/\/+$/, ''); }
  function ativo(){ return /^https:\/\/[^\s]+$/.test(base()); }
  function caminho(topico){ return base() + '/chamadas/' + encodeURIComponent(topico) + '.json'; }
  var ORDEM = 'orderBy=%22%24key%22';

  // Envia uma chamada (cria um item novo no canal). Devolve a resposta do fetch.
  function publicar(topico, payload){
    return fetch(caminho(topico), { method: 'POST', body: JSON.stringify(payload), cache: 'no-store' });
  }

  // Confere se o banco responde (usado pela bolinha de status dos painéis).
  async function verificar(topico){
    try{
      var r = await fetch(caminho(topico) + '?' + ORDEM + '&limitToLast=1', { cache: 'no-store' });
      return r.ok;
    }catch(_){ return false; }
  }

  // Fica consultando o canal e avisa cada chamada NOVA (as antigas são ignoradas).
  function assinar(topico, aoReceber, aoMudarStatus){
    var parado = false, timer = null, ultima = null, falhas = 0;
    async function ciclo(){
      if(parado) return;
      var espera = 1500;
      try{
        var url = caminho(topico) + '?' + ORDEM;
        if(ultima === null) url += '&limitToLast=1';
        else if(ultima !== '') url += '&startAt=%22' + encodeURIComponent(ultima) + '%22';
        var r = await fetch(url, { cache: 'no-store' });
        if(!r.ok) throw new Error('http ' + r.status);
        var dados = await r.json();
        var chaves = dados ? Object.keys(dados).sort() : [];
        if(ultima === null){
          ultima = chaves.length ? chaves[chaves.length - 1] : '';   // primeira leitura: só marca o ponto de partida
        }else{
          for(var i = 0; i < chaves.length; i++){
            var k = chaves[i];
            if(k > ultima){ ultima = k; try{ aoReceber(dados[k]); }catch(_){} }
          }
        }
        falhas = 0;
        if(aoMudarStatus) aoMudarStatus(true);
      }catch(_){
        falhas++;
        if(aoMudarStatus) aoMudarStatus(false);
        espera = Math.min(1500 * Math.pow(2, falhas), 15000);
      }
      if(!parado) timer = setTimeout(ciclo, espera);
    }
    ciclo();
    return function(){ parado = true; clearTimeout(timer); };
  }

  window.Rede = { ativo: ativo, publicar: publicar, verificar: verificar, assinar: assinar };
})();

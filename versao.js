/* versao.js — NÚMERO DA VERSÃO DO SISTEMA (um só lugar).
   Para mudar a versão em TODAS as telas, altere só a linha abaixo e envie este arquivo ao GitHub.
   Cada tela lê este número e mostra no rodapé: "Versão X — Desenvolvido e programado por ..." */
window.CHAMADOR_VERSAO = '1.032';

(function(){
  function aplicar(){
    var texto = 'Versão ' + window.CHAMADOR_VERSAO + ' — Desenvolvido e programado por Thiago Carneiro de Oliveira';
    var itens = document.querySelectorAll('[data-versao]');
    for(var i = 0; i < itens.length; i++) itens[i].textContent = texto;
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aplicar);
  else aplicar();
})();

/* tema.js — tema de Natal (liga/desliga em config.js: window.CHAMADOR_TEMA = 'natal' ou '') */
(function(){
  if(String(window.CHAMADOR_TEMA || '').toLowerCase() !== 'natal') return;

  var raiz = document.documentElement;
  // tela de exibição (fundo escuro) x painéis/login (fundo claro)
  var ehExibicao = /\/chamada(\.html)?$/.test(location.pathname);
  raiz.classList.add('tema-natal', ehExibicao ? 'natal-escuro' : 'natal-claro');

  // ---- guirlanda de luzes (SVG repetido na horizontal, as lâmpadas piscam) ----
  function lampada(x, y, cor, atraso){
    return '<line x1="'+x+'" y1="'+y+'" x2="'+x+'" y2="'+(y+1.6)+'" stroke="#2F8F4E" stroke-width="1"/>'
         + '<circle cx="'+x+'" cy="'+(y+3.9)+'" r="2.3" fill="'+cor+'">'
         + '<animate attributeName="opacity" values="1;.35;1" dur="1.8s" begin="'+atraso+'s" repeatCount="indefinite"/></circle>';
  }
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="16" viewBox="0 0 120 16">'
    + '<path d="M0 .5 Q60 17 120 .5" fill="none" stroke="#2F8F4E" stroke-width="2.2"/>'
    + lampada(15, 4.1, '#E53935', 0) + lampada(45, 8.2, '#F9C74F', .45)
    + lampada(75, 8.2, '#4FC3F7', .9) + lampada(105, 4.1, '#E53935', 1.35)
    + '</svg>';
  var guirlanda = 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svg) + '")';

  var css = ''
  + ':root.tema-natal{--mint:#1E6B3A;--mint-soft:#DDEBDD;}'
  // faixa de bengala doce no topo de todas as telas
  + 'html.tema-natal body::before{content:"";position:fixed;top:0;left:0;right:0;height:6px;z-index:60;pointer-events:none;'
  +   'background:repeating-linear-gradient(135deg,#C62F36 0 12px,#FFFFFF 12px 24px);}'
  // guirlanda pendurada logo abaixo do cabeçalho
  + 'html.tema-natal header{position:relative;}'
  + 'html.tema-natal header::after{content:"";position:absolute;left:0;right:0;top:100%;height:16px;z-index:40;pointer-events:none;'
  +   'background-image:'+guirlanda+';background-repeat:repeat-x;background-size:120px 16px;}'
  + 'html.tema-natal .guirlanda-topo{position:fixed;left:0;right:0;top:6px;height:16px;z-index:40;pointer-events:none;'
  +   'background-image:'+guirlanda+';background-repeat:repeat-x;background-size:120px 16px;}'
  // neve caindo (fica atrás do conteúdo)
  + '#neve-natal{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none;}'
  + '#neve-natal span{position:absolute;top:-8vh;line-height:1;animation:neve-cai linear infinite;will-change:transform;}'
  + 'html.natal-escuro #neve-natal span{color:#FFFFFF;opacity:.8;text-shadow:0 0 4px rgba(255,255,255,.6);}'
  + 'html.natal-claro #neve-natal span{color:#8FB3D9;opacity:.9;text-shadow:0 0 3px rgba(255,255,255,.9);}'
  + '@keyframes neve-cai{0%{transform:translate3d(0,-8vh,0) rotate(0deg);}100%{transform:translate3d(var(--dx,30px),112vh,0) rotate(360deg);}}'
  + '@media (prefers-reduced-motion: reduce){#neve-natal{display:none;}}'
  // ---- painéis e login (fundo claro) ----
  + 'html.natal-claro .call-btn,html.natal-claro .enter-btn{background:#C62F36;color:#FFFFFF;box-shadow:0 3px 0 #8E1F25;}'
  + 'html.natal-claro .call-btn:hover:not(:disabled),html.natal-claro .enter-btn:hover{background:#D63B42;}'
  + 'html.natal-claro .call-btn:active,html.natal-claro .enter-btn:active{box-shadow:0 0 0 #8E1F25;}'
  + 'html.natal-claro .brand .mark{color:#C62F36;border-color:#C62F36;}'
  + 'html.natal-claro .brand h1::after{content:" \\1F384";}'
  + 'html.natal-claro .card{border-top:5px solid #C62F36;}'
  // ---- tela de exibição (fundo escuro) ----
  + 'html.natal-escuro{--bg:#0B2D1B;--bg-raised:#12402A;--line:#2C6A47;--amber:#E8B84A;--ink:#FFF8EC;--muted:#A9C9B3;}'
  + 'html.natal-escuro body{background:radial-gradient(ellipse at top,#1F6040 0%,#0B2D1B 62%) !important;}'
  + 'html.natal-escuro .flap-inner{background:linear-gradient(180deg,#C62F36 0%,#8E1F25 100%) !important;border-color:#E8B84A !important;color:#FFF8EC !important;}'
  + 'html.natal-escuro .room-line{color:#FFF8EC;}'
  + 'html.natal-escuro .idle .breathe{background:#E8B84A;}'
  + 'html.natal-escuro .idle::before{content:"\\1F384";font-size:64px;line-height:1;}'
  + 'html.natal-escuro .brand::after{content:" \\1F384";}';

  var st = document.createElement('style');
  st.id = 'tema-natal-css';
  st.textContent = css;
  document.head.appendChild(st);

  function montar(){
    if(document.getElementById('neve-natal')) return;
    // sem cabeçalho (ex.: tela de login): guirlanda fixa no topo
    if(!document.querySelector('header')){
      var g = document.createElement('div'); g.className = 'guirlanda-topo'; g.setAttribute('aria-hidden','true');
      document.body.appendChild(g);
    }
    var neve = document.createElement('div'); neve.id = 'neve-natal'; neve.setAttribute('aria-hidden','true');
    var simbolos = ['\u2744','\u2745','\u2022'];
    for(var i = 0; i < 26; i++){
      var f = document.createElement('span');
      f.textContent = simbolos[i % simbolos.length];
      f.style.left = (Math.random() * 100) + 'vw';
      f.style.fontSize = (10 + Math.random() * 14) + 'px';
      f.style.animationDuration = (9 + Math.random() * 12) + 's';
      f.style.animationDelay = (-Math.random() * 20) + 's';
      f.style.setProperty('--dx', ((Math.random() * 80) - 40) + 'px');
      neve.appendChild(f);
    }
    document.body.appendChild(neve);
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar);
  else montar();
})();

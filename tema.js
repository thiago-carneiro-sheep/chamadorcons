/* tema.js — temas sazonais das telas.
   Escolha em config.js:  window.CHAMADOR_TEMA = 'natal' | 'anonovo' | 'auto' | ''
   'auto' = Natal de 1 a 25/12, Ano Novo de 26/12 a 06/01 e visual normal no resto do ano.
   (usa a data do aparelho — se a TV estiver com a data errada, o tema também ficará errado) */
(function(){
  var cfg = String(window.CHAMADOR_TEMA || '').toLowerCase().replace(/[^a-z]/g, '');

  function porData(){
    var d = new Date(), m = d.getMonth() + 1, dia = d.getDate();
    if(m === 12 && dia <= 25) return 'natal';
    if((m === 12 && dia >= 26) || (m === 1 && dia <= 6)) return 'anonovo';
    return '';
  }
  var tema = (cfg === 'auto') ? porData() : cfg;

  var raiz = document.documentElement;
  // tela de exibição (fundo escuro) x painéis/login (fundo claro)
  var escuro = /\/chamada(\.html)?$/.test(location.pathname);
  var ehEnfermagem = /\/chamadorenf(\.html)?$/.test(location.pathname);

  // visual personalizado (conta enfermeirosFla): vale só no painel de enfermagem
  var fla = false;
  try{ fla = sessionStorage.getItem('cp_tema_fla') === '1'; }catch(_){}
  if(fla && ehEnfermagem) tema = 'fla';

  if(tema !== 'natal' && tema !== 'anonovo' && tema !== 'fla') return;

  function injetarCSS(css){
    var st = document.createElement('style');
    st.id = 'tema-natal-css';            // mesmo id nos dois temas (só um fica ativo)
    st.textContent = css;
    document.head.appendChild(st);
  }
  function aoCarregar(fn){
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn();
  }
  function estrela(cx, cy, R, r, cor, atraso){
    var pts = [];
    for(var i = 0; i < 10; i++){
      var ang = (-90 + i * 36) * Math.PI / 180, raio = (i % 2 === 0) ? R : r;
      pts.push((cx + raio * Math.cos(ang)).toFixed(2) + ',' + (cy + raio * Math.sin(ang)).toFixed(2));
    }
    return '<line x1="'+cx+'" y1="'+(cy-R-1.6)+'" x2="'+cx+'" y2="'+(cy-R+.4)+'" stroke="#D9A21B" stroke-width="1"/>'
         + '<polygon points="'+pts.join(' ')+'" fill="'+cor+'">'
         + '<animate attributeName="opacity" values="1;.3;1" dur="1.6s" begin="'+atraso+'s" repeatCount="indefinite"/></polygon>';
  }
  function lampada(x, y, cor, atraso){
    return '<line x1="'+x+'" y1="'+y+'" x2="'+x+'" y2="'+(y+1.6)+'" stroke="#2F8F4E" stroke-width="1"/>'
         + '<circle cx="'+x+'" cy="'+(y+3.9)+'" r="2.3" fill="'+cor+'">'
         + '<animate attributeName="opacity" values="1;.35;1" dur="1.8s" begin="'+atraso+'s" repeatCount="indefinite"/></circle>';
  }
  function dataUri(svg){ return 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svg) + '")'; }
  function marcarSemCabecalho(){
    if(!document.querySelector('header')){
      var g = document.createElement('div'); g.className = 'guirlanda-topo'; g.setAttribute('aria-hidden','true');
      document.body.appendChild(g);
    }
  }

  /* ========================= FLAMENGO ========================== */
  function flamengo(){
    raiz.classList.add('tema-fla');
    injetarCSS(''
    + 'html.tema-fla{--mint:#C8102E;--mint-soft:#FBE3E6;}'
    // faixa de listras rubro-negras no topo
    + 'html.tema-fla body::before{content:"";position:fixed;top:0;left:0;right:0;height:6px;z-index:60;pointer-events:none;'
    +   'background:repeating-linear-gradient(90deg,#C8102E 0 20px,#000000 20px 40px);}'
    // cabeçalho preto com filete vermelho
    + 'html.tema-fla header{background:#111111 !important;border-bottom:3px solid #C8102E !important;}'
    + 'html.tema-fla header h1,html.tema-fla header .status,html.tema-fla header .gear{color:#FFFFFF !important;}'
    + 'html.tema-fla header .gear:hover{background:rgba(255,255,255,.12) !important;}'
    + 'html.tema-fla .brand .mark{color:#FF4D63;border-color:#FF4D63;}'
    + 'html.tema-fla .brand h1::after{content:" \\1F534\\26AB";}'
    // botão principal vermelho; a bolinha de "conectado" continua verde
    + 'html.tema-fla .call-btn{background:#C8102E;color:#FFFFFF;box-shadow:0 3px 0 #7A0A1C;}'
    + 'html.tema-fla .call-btn:hover:not(:disabled){background:#E01836;}'
    + 'html.tema-fla .call-btn:active{box-shadow:0 0 0 #7A0A1C;}'
    + 'html.tema-fla .dot.online{background:#2E9E55;}'
    + 'html.tema-fla .card{border-top:5px solid #C8102E;}'
    // marca d'água no canto inferior direito (no lugar do desenho do ipê)
    + 'html.tema-fla #wallpaper{display:none !important;}'
    + '#marca-fla{position:fixed;right:36px;bottom:34px;width:min(38vw,440px);aspect-ratio:1/1;z-index:-1;pointer-events:none;opacity:.15;}'
    + '#marca-fla img,#marca-fla svg{width:100%;height:100%;object-fit:contain;display:block;}');

    // Usa o arquivo de imagem do próprio usuário (escudo-fla.png ou escudo-fla.svg, na mesma pasta das telas).
    // Se não existir, mostra uma marca d'água genérica (bola listrada rubro-negra + "MENGÃO").
    var GENERICA = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><clipPath id="bola"><circle cx="100" cy="100" r="92"/></clipPath></defs>'
      + '<g clip-path="url(#bola)">'
      + [0,1,2,3,4,5,6,7].map(function(i){ return '<rect x="0" y="'+(i*25)+'" width="200" height="25" fill="'+(i%2?'#000000':'#C8102E')+'"/>'; }).join('')
      + '</g><circle cx="100" cy="100" r="92" fill="none" stroke="#FFFFFF" stroke-width="5"/>'
      + '<rect x="22" y="80" width="156" height="40" rx="8" fill="#FFFFFF"/>'
      + '<text x="100" y="109" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="800" font-size="27" fill="#000000">MENG\u00C3O</text></svg>';
    aoCarregar(function(){
      if(document.getElementById('marca-fla')) return;
      var box = document.createElement('div'); box.id = 'marca-fla'; box.setAttribute('aria-hidden','true');
      var img = document.createElement('img'), nomes = ['escudo-fla.png', 'escudo-fla.svg'], i = 0;
      img.alt = '';
      img.onerror = function(){
        i++;
        if(i < nomes.length) img.src = nomes[i];
        else box.innerHTML = GENERICA;
      };
      img.src = nomes[0];
      box.appendChild(img);
      document.body.appendChild(box);
    });
  }

  /* =========================== NATAL =========================== */
  function natal(){
    raiz.classList.add('tema-natal', escuro ? 'natal-escuro' : 'natal-claro');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="16" viewBox="0 0 120 16">'
      + '<path d="M0 .5 Q60 17 120 .5" fill="none" stroke="#2F8F4E" stroke-width="2.2"/>'
      + lampada(15, 4.1, '#E53935', 0) + lampada(45, 8.2, '#F9C74F', .45)
      + lampada(75, 8.2, '#4FC3F7', .9) + lampada(105, 4.1, '#E53935', 1.35) + '</svg>';
    var guirlanda = dataUri(svg);
    injetarCSS(''
    + ':root.tema-natal{--mint:#1E6B3A;--mint-soft:#DDEBDD;}'
    + 'html.tema-natal body::before{content:"";position:fixed;top:0;left:0;right:0;height:6px;z-index:60;pointer-events:none;'
    +   'background:repeating-linear-gradient(135deg,#C62F36 0 12px,#FFFFFF 12px 24px);}'
    + 'html.tema-natal header{position:relative;}'
    + 'html.tema-natal header::after{content:"";position:absolute;left:0;right:0;top:100%;height:16px;z-index:40;pointer-events:none;'
    +   'background-image:'+guirlanda+';background-repeat:repeat-x;background-size:120px 16px;}'
    + 'html.tema-natal .guirlanda-topo{position:fixed;left:0;right:0;top:6px;height:16px;z-index:40;pointer-events:none;'
    +   'background-image:'+guirlanda+';background-repeat:repeat-x;background-size:120px 16px;}'
    + '#neve-natal{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none;}'
    + '#neve-natal span{position:absolute;top:-8vh;line-height:1;animation:neve-cai linear infinite;will-change:transform;}'
    + 'html.natal-escuro #neve-natal span{color:#FFFFFF;opacity:.8;text-shadow:0 0 4px rgba(255,255,255,.6);}'
    + 'html.natal-claro #neve-natal span{color:#8FB3D9;opacity:.9;text-shadow:0 0 3px rgba(255,255,255,.9);}'
    + '@keyframes neve-cai{0%{transform:translate3d(0,-8vh,0) rotate(0deg);}100%{transform:translate3d(var(--dx,30px),112vh,0) rotate(360deg);}}'
    + '@media (prefers-reduced-motion: reduce){#neve-natal{display:none;}}'
    + 'html.natal-claro .call-btn,html.natal-claro .enter-btn{background:#C62F36;color:#FFFFFF;box-shadow:0 3px 0 #8E1F25;}'
    + 'html.natal-claro .call-btn:hover:not(:disabled),html.natal-claro .enter-btn:hover{background:#D63B42;}'
    + 'html.natal-claro .call-btn:active,html.natal-claro .enter-btn:active{box-shadow:0 0 0 #8E1F25;}'
    + 'html.natal-claro .brand .mark{color:#C62F36;border-color:#C62F36;}'
    + 'html.natal-claro .brand h1::after{content:" \\1F384";}'
    + 'html.natal-claro .card{border-top:5px solid #C62F36;}'
    + 'html.natal-escuro{--bg:#0B2D1B;--bg-raised:#12402A;--line:#2C6A47;--amber:#E8B84A;--ink:#FFF8EC;--muted:#A9C9B3;}'
    + 'html.natal-escuro body{background:radial-gradient(ellipse at top,#1F6040 0%,#0B2D1B 62%) !important;}'
    + 'html.natal-escuro .flap-inner{background:linear-gradient(180deg,#C62F36 0%,#8E1F25 100%) !important;border-color:#E8B84A !important;color:#FFF8EC !important;}'
    + 'html.natal-escuro .room-line{color:#FFF8EC;}'
    + 'html.natal-escuro .idle .breathe{background:#E8B84A;}'
    + 'html.natal-escuro .idle::before{content:"\\1F384";font-size:64px;line-height:1;}'
    + 'html.natal-escuro .brand::after{content:" \\1F384";}');

    aoCarregar(function(){
      if(document.getElementById('neve-natal')) return;
      marcarSemCabecalho();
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
    });
  }

  /* ========================= ANO NOVO ========================== */
  function anoNovo(){
    raiz.classList.add('tema-anonovo', escuro ? 'novo-escuro' : 'novo-claro');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="16" viewBox="0 0 120 16">'
      + '<path d="M0 .5 Q60 17 120 .5" fill="none" stroke="#D9A21B" stroke-width="1.6"/>'
      + estrela(15, 8.6, 3.4, 1.4, '#F2B632', 0) + estrela(45, 12.4, 3.4, 1.4, '#E91E63', .4)
      + estrela(75, 12.4, 3.4, 1.4, '#7E57C2', .8) + estrela(105, 8.6, 3.4, 1.4, '#26A69A', 1.2) + '</svg>';
    var fios = dataUri(svg);
    injetarCSS(''
    + 'html.tema-anonovo body::before{content:"";position:fixed;top:0;left:0;right:0;height:6px;z-index:60;pointer-events:none;'
    +   'background:repeating-linear-gradient(135deg,#E8B84A 0 12px,#C9CED6 12px 24px);}'
    + 'html.tema-anonovo header{position:relative;}'
    + 'html.tema-anonovo header::after{content:"";position:absolute;left:0;right:0;top:100%;height:16px;z-index:40;pointer-events:none;'
    +   'background-image:'+fios+';background-repeat:repeat-x;background-size:120px 16px;}'
    + 'html.tema-anonovo .guirlanda-topo{position:fixed;left:0;right:0;top:6px;height:16px;z-index:40;pointer-events:none;'
    +   'background-image:'+fios+';background-repeat:repeat-x;background-size:120px 16px;}'
    + '#fogos-anonovo{position:fixed;left:0;top:0;width:100%;height:100%;z-index:-1;pointer-events:none;}'
    + '@media (prefers-reduced-motion: reduce){#fogos-anonovo{display:none;}}'
    // painéis e login (fundo claro)
    + 'html.novo-claro{--mint:#1F2A6E;--mint-soft:#E3E7F8;}'
    + 'html.novo-claro .call-btn,html.novo-claro .enter-btn{background:#1F2A6E;color:#FFD86B;box-shadow:0 3px 0 #121A45;}'
    + 'html.novo-claro .call-btn:hover:not(:disabled),html.novo-claro .enter-btn:hover{background:#2A3890;}'
    + 'html.novo-claro .call-btn:active,html.novo-claro .enter-btn:active{box-shadow:0 0 0 #121A45;}'
    + 'html.novo-claro .dot.online{background:#2E9E55;}'
    + 'html.novo-claro .brand .mark{color:#B8860B;border-color:#B8860B;}'
    + 'html.novo-claro .brand h1::after{content:" \\1F386";}'
    + 'html.novo-claro .card{border-top:5px solid #E8B84A;}'
    // tela de exibição (fundo escuro)
    + 'html.novo-escuro{--bg:#080B22;--bg-raised:#10173A;--line:#2A3568;--amber:#FFD86B;--ink:#F4F6FF;--muted:#9AA6D6;}'
    + 'html.novo-escuro body{background:radial-gradient(ellipse at top,#1A2360 0%,#070A1E 65%) !important;}'
    + 'html.novo-escuro .flap-inner{background:linear-gradient(180deg,#26307A 0%,#141B4D 100%) !important;border-color:#FFD86B !important;color:#FFF3C4 !important;}'
    + 'html.novo-escuro .room-line{color:#F4F6FF;}'
    + 'html.novo-escuro .idle .breathe{background:#FFD86B;}'
    + 'html.novo-escuro .idle::before{content:"\\1F386";font-size:64px;line-height:1;}'
    + 'html.novo-escuro .idle::after{content:"Feliz Ano Novo!";font-weight:800;font-size:28px;color:#FFD86B;}'
    + 'html.novo-escuro .brand::after{content:" \\1F386";}');

    aoCarregar(function(){
      if(document.getElementById('fogos-anonovo')) return;
      marcarSemCabecalho();
      if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      var c = document.createElement('canvas'); c.id = 'fogos-anonovo'; c.setAttribute('aria-hidden','true');
      document.body.appendChild(c);
      var ctx = c.getContext && c.getContext('2d');
      if(!ctx) return;

      var dpr = Math.min(window.devicePixelRatio || 1, 1.5), w = 0, h = 0;
      function redimensionar(){
        w = window.innerWidth || 800; h = window.innerHeight || 600;
        c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      redimensionar();
      window.addEventListener('resize', redimensionar);

      // cores vivas no fundo escuro; mais fortes (e sem brilho aditivo) no fundo claro
      var cores = escuro ? ['#FFD86B','#FFFFFF','#FF5FA2','#6FE3FF','#B28DFF','#7CFFB2']
                         : ['#D99A00','#D81B60','#1E88E5','#8E24AA','#2E9E55','#F4511E'];
      function rand(a, b){ return a + Math.random() * (b - a); }
      var foguetes = [], particulas = [], proximo = 0;

      function lancar(){
        foguetes.push({ x: rand(.08, .92) * w, y: h + 8, vy: -rand(5.2, 7.2), alvo: rand(.12, .5) * h,
                        cor: cores[Math.floor(Math.random() * cores.length)] });
      }
      function explodir(f){
        var n = Math.round(rand(16, 26)), dois = Math.random() < .35,
            cor2 = cores[Math.floor(Math.random() * cores.length)];
        for(var i = 0; i < n; i++){
          var ang = (Math.PI * 2 * i) / n + rand(-.08, .08), vel = rand(1.1, 3.0);
          particulas.push({ x: f.x, y: f.y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel,
                            vida: 1, decai: rand(.011, .019), r: rand(1.2, 2.1), cor: (dois && i % 2) ? cor2 : f.cor });
        }
      }
      function quadro(t){
        if(!document.hidden){
          if(!foguetes.length && !particulas.length) ctx.clearRect(0, 0, w, h);
          ctx.globalCompositeOperation = 'destination-out';   // apaga aos poucos = rastro
          ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(0, 0, w, h);
          ctx.globalCompositeOperation = escuro ? 'lighter' : 'source-over';

          if(t >= proximo){ lancar(); proximo = t + rand(900, 2300); }

          for(var i = foguetes.length - 1; i >= 0; i--){
            var f = foguetes[i]; f.y += f.vy; f.vy *= .992;
            ctx.globalAlpha = 1; ctx.fillStyle = f.cor;
            ctx.beginPath(); ctx.arc(f.x, f.y, 1.6, 0, 6.2832); ctx.fill();
            if(f.y <= f.alvo){ explodir(f); foguetes.splice(i, 1); }
          }
          for(var j = particulas.length - 1; j >= 0; j--){
            var p = particulas[j];
            p.x += p.vx; p.y += p.vy; p.vx *= .985; p.vy = p.vy * .985 + .035; p.vida -= p.decai;
            if(p.vida <= 0){ particulas.splice(j, 1); continue; }
            ctx.fillStyle = p.cor;
            ctx.globalAlpha = Math.max(p.vida, 0) * .25;            // brilho suave ao redor
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 2.4, 0, 6.2832); ctx.fill();
            ctx.globalAlpha = Math.max(p.vida, 0);                  // ponto central
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
        window.requestAnimationFrame(quadro);
      }
      window.requestAnimationFrame(quadro);
    });
  }

  if(tema === 'fla') flamengo(); else if(tema === 'natal') natal(); else anoNovo();
})();

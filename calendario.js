/* calendario.js — aba "Calendário" (Escalas) do painel de enfermagem, com eventos guardados no Firebase.
   Aparece só para logins que pedem o calendário (ex.: ipeazul).
   • Com o Firebase ligado (config.js): dá para ADICIONAR, EDITAR e APAGAR eventos pela própria tela.
   • Sem o banco (ou com erro): mostra a lista original abaixo (T, E, N), só para leitura.
   A lista E é também a "semente": é copiada para o banco na primeira vez que a aba é aberta. */
(function(){
  var ativo = false;
  try{ ativo = sessionStorage.getItem('cp_calendario') === '1'; }catch(_){}
  if(!ativo) return;

  var ANO_INI = 2027, ANO_FIM = 2040, GRUPO = 'ipe-azul';
  var T = {
    R:{n:"Reunião",h:"8h",s:"Reunião 8h"},
    H:{n:"Hiperdia (manhã)",h:"manhã",s:"Hiperdia"},
    P:{n:"Puericultura + Bolsa Família",h:"14h–18h",l:"Ipê Azul",s:"Puericultura 14h"},
    V:{n:"Preventivo + Bolsa Família",h:"7h30–10h30",l:"Vô Cuca",s:"Preventivo 7h30"},
    O:{n:"Outro evento",h:"",s:"Evento"}};
  var MES = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
  var DS = ["dom","seg","ter","qua","qui","sex","sáb"];
  // [mês (0 = janeiro), dia, tipo, observação / equipe]  — todos de 2027
  var E = [
    [0,6,"R"],[0,13,"H","Ilma e Sandra"],[0,20,"R"],[0,20,"P"],[0,27,"H","David e Luzia"],
    [1,3,"H","Renata, Andrea e Sérgio"],[1,17,"P"],[1,23,"V"],[1,24,"R"],
    [2,3,"H","Ilma e Sandra"],[2,10,"H","David e Luzia"],[2,17,"R"],[2,17,"P"],
    [3,7,"R"],[3,14,"H","Renata e Andrea"],[3,14,"P","Trocado do dia 21 (feriado)"],[3,21,"R","Tiradentes: confirmar"],[3,27,"V"],[3,28,"H","Sérgio"],
    [4,19,"H","Ilma e Sandra"],[4,26,"H","David e Luzia"],
    [5,2,"R"],[5,9,"H","Renata e Andrea"],[5,16,"R"],[5,16,"P"],[5,23,"H","Sérgio"],[5,29,"V"],
    [6,7,"H","Ilma e Sandra"],[6,14,"H","David e Luzia"],[6,21,"R"],
    [7,4,"R"],[7,11,"H","Renata e Andrea"],[7,18,"R"],[7,18,"P"],[7,25,"H","Sérgio"],[7,31,"V"],
    [8,1,"R"],[8,8,"H","Ilma e Sandra"],[8,15,"R"],[8,15,"P"],[8,22,"H","David e Luzia"],[8,28,"V"],
    [9,6,"H","Renata e Andrea"],[9,20,"H","Sérgio"],[9,26,"V"],
    [10,3,"H","Ilma e Sandra"],[10,10,"H","David e Luzia"],[10,17,"H","Renata e Andrea"],[10,17,"P"],[10,24,"H","Sérgio"]];
  // avisos por mês, no formato "ano-mês" (mês 0 = janeiro)
  var N = {
    "2027-1":["Hiperdia suspenso de 08 a 22/02 (férias médicas)."],
    "2027-4":["Sem Puericultura e Preventivo.","Hiperdia suspenso de 17 a 31/05 (conferir com a coordenação: há Hiperdia listado nos dias 19 e 26)."],
    "2027-6":["Sem Puericultura e Preventivo."],
    "2027-9":["Sem Puericultura."],
    "2027-11":["Sem atendimento em dezembro."]};

  var CSS = ''
  + '#cal-abas{display:flex;gap:6px;padding:12px 24px 0;border-bottom:1px solid var(--line);}'
  + '.cal-aba{border:1px solid var(--line);border-bottom:none;background:var(--paper-raised);color:var(--muted);font:inherit;font-weight:700;font-size:13px;padding:8px 20px;border-radius:8px 8px 0 0;cursor:pointer;}'
  + '.cal-aba.ativa{background:var(--mint);border-color:var(--mint);color:#FFFFFF;}'
  + '#aba-calendario{flex:1;min-height:0;overflow:auto;display:none;padding:16px 24px 48px;color:#16252b;'
  +   '--cbg:#f3f6f4;--ccard:#fff;--cmute:#5a6b70;--cline:#d8e1de;--cink:#16252b;'
  +   '--r:#6b5b95;--rb:#ece8f6;--h:#1b7f6b;--hb:#dcf1ec;--p:#c2570c;--pb:#fbe9da;--v:#b03a6e;--vb:#f8e2ec;--o:#2f6f8f;--ob:#e1eff6;--warn:#fff4c9;--warni:#6b5300;}'
  + '#aba-calendario .cal-wrap{max-width:980px;margin:0 auto;}'
  + '#aba-calendario .cal-topo{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:4px;}'
  + '#aba-calendario .cal-h{font-size:22px;font-weight:800;margin:0;flex:1;}'
  + '#aba-calendario .cal-sub{color:var(--cmute);margin:0 0 12px;font-size:14px;}'
  + '#aba-calendario .cal-primario{background:var(--cink);color:#fff;border:none;border-radius:8px;padding:9px 16px;font:inherit;font-weight:700;font-size:14px;cursor:pointer;}'
  + '#aba-calendario .cal-primario:disabled{opacity:.4;cursor:default;}'
  + '#aba-calendario .cal-aviso{border-radius:8px;padding:8px 12px;margin:0 0 12px;font-size:14px;background:#fde8e8;color:#8a1f1f;}'
  + '#aba-calendario .cal-aviso.info{background:var(--warn);color:var(--warni);}'
  + '#aba-calendario .cal-legend{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;}'
  + '#aba-calendario .cal-f{border:2px solid var(--c);background:var(--cb);color:var(--c);border-radius:999px;padding:5px 12px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;}'
  + '#aba-calendario .cal-f[aria-pressed="false"]{background:transparent;opacity:.55;text-decoration:line-through;}'
  + '#aba-calendario button:focus-visible,#aba-calendario input:focus-visible,#aba-calendario select:focus-visible{outline:3px solid var(--cink);outline-offset:2px;}'
  + '#aba-calendario .cal-months{display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:8px;}'
  + '#aba-calendario .cal-m{flex:0 0 auto;border:1px solid var(--cline);background:var(--ccard);color:var(--cink);border-radius:8px;padding:6px 11px;font:inherit;font-size:13px;cursor:pointer;}'
  + '#aba-calendario .cal-m[aria-current="true"]{background:var(--cink);color:#fff;border-color:var(--cink);}'
  + '#aba-calendario .cal-nav{display:flex;align-items:center;gap:8px;margin-bottom:10px;}'
  + '#aba-calendario .cal-nav h3{flex:1;margin:0;font-size:20px;text-align:center;}'
  + '#aba-calendario .cal-nav button{background:var(--ccard);border:1px solid var(--cline);color:var(--cink);border-radius:8px;width:44px;height:40px;font-size:19px;cursor:pointer;}'
  + '#aba-calendario .cal-nav button:disabled{opacity:.35;cursor:default;}'
  + '#aba-calendario .cal-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:1px;background:var(--cline);border:1px solid var(--cline);border-radius:10px;overflow:hidden;}'
  + '#aba-calendario .cal-dow{background:var(--ccard);text-align:center;font-size:12px;color:var(--cmute);padding:5px 0;font-weight:600;}'
  + '#aba-calendario .cal-d{background:var(--ccard);min-height:84px;padding:4px;display:flex;flex-direction:column;gap:3px;}'
  + '#aba-calendario .cal-grid.edita .cal-d:not(.cal-o){cursor:pointer;}'
  + '#aba-calendario .cal-grid.edita .cal-d:not(.cal-o):hover{background:#f1f6f4;}'
  + '#aba-calendario .cal-d.cal-o{background:var(--cbg);opacity:.6;}'
  + '#aba-calendario .cal-n{font-size:12px;color:var(--cmute);}'
  + '#aba-calendario .cal-d.cal-t .cal-n{background:var(--cink);color:#fff;border-radius:999px;width:22px;text-align:center;font-weight:700;}'
  + '#aba-calendario .cal-chip{font-size:11px;line-height:1.25;border-left:4px solid var(--c);background:var(--cb);color:var(--cink);padding:2px 4px;border-radius:3px;overflow:hidden;}'
  + '#aba-calendario .cal-chip b{color:var(--c);}'
  + '#aba-calendario .cal-note{background:var(--warn);color:var(--warni);border-radius:8px;padding:8px 12px;margin:12px 0 0;font-size:14px;}'
  + '#aba-calendario .cal-list{margin:16px 0 0;padding:0;list-style:none;display:grid;gap:8px;}'
  + '#aba-calendario .cal-list li{background:var(--ccard);border:1px solid var(--cline);border-left:6px solid var(--c);border-radius:8px;padding:9px 12px;display:grid;grid-template-columns:76px 1fr auto;gap:2px 10px;align-items:center;}'
  + '#aba-calendario .cal-dt{font-weight:700;}'
  + '#aba-calendario .cal-dt small{display:block;color:var(--cmute);font-weight:400;}'
  + '#aba-calendario .cal-tt{font-weight:700;color:var(--c);}'
  + '#aba-calendario .cal-ex{color:var(--cmute);font-size:14px;}'
  + '#aba-calendario .cal-ed{background:transparent;border:1px solid var(--cline);color:var(--cink);border-radius:6px;padding:4px 10px;font:inherit;font-size:13px;cursor:pointer;}'
  + '#aba-calendario .cal-vazio{color:var(--cmute);padding:14px 0;display:block !important;border:0 !important;background:none !important;}'
  + '#aba-calendario .cal-rodape{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px;}'
  + '#aba-calendario .cal-sec{background:transparent;border:1px solid var(--cline);color:var(--cmute);border-radius:8px;padding:7px 12px;font:inherit;font-size:13px;cursor:pointer;}'
  + '#aba-calendario .cal-R{--c:var(--r);--cb:var(--rb);}#aba-calendario .cal-H{--c:var(--h);--cb:var(--hb);}'
  + '#aba-calendario .cal-P{--c:var(--p);--cb:var(--pb);}#aba-calendario .cal-V{--c:var(--v);--cb:var(--vb);}#aba-calendario .cal-O{--c:var(--o);--cb:var(--ob);}'
  // janela de adicionar/editar
  + '#aba-calendario .cal-fundo{position:fixed;inset:0;z-index:300;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.5);}'
  + '#aba-calendario .cal-fundo.aberto{display:flex;}'
  + '#aba-calendario .cal-modal{background:#fff;color:#16252b;border-radius:12px;padding:18px 20px;width:100%;max-width:420px;max-height:92vh;overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.35);}'
  + '#aba-calendario .cal-modal h4{margin:0 0 12px;font-size:18px;}'
  + '#aba-calendario .cal-modal label{display:block;font-size:12px;font-weight:700;color:var(--cmute);margin:10px 0 4px;text-transform:none;letter-spacing:0;}'
  + '#aba-calendario .cal-modal input,#aba-calendario .cal-modal select{width:100%;padding:9px 10px;font:inherit;font-size:15px;border:2px solid var(--cline);border-radius:8px;background:#fff;color:var(--cink);}'
  + '#aba-calendario .cal-erro{color:#b3261e;font-size:13px;min-height:18px;margin-top:10px;}'
  + '#aba-calendario .cal-botoes{display:flex;gap:8px;margin-top:6px;flex-wrap:wrap;}'
  + '#aba-calendario .cal-botoes .cal-apagar{margin-left:auto;background:#fff;color:#b3261e;border:1px solid #b3261e;border-radius:8px;padding:9px 14px;font:inherit;font-weight:700;font-size:14px;cursor:pointer;}'
  + '#aba-calendario .cal-botoes .cal-cancelar{background:#fff;color:var(--cink);border:1px solid var(--cline);border-radius:8px;padding:9px 14px;font:inherit;font-weight:700;font-size:14px;cursor:pointer;}'
  + '@media (max-width:640px){#aba-calendario .cal-d{min-height:62px;}'
  +   '#aba-calendario .cal-chip{font-size:0;padding:0;height:8px;border-left-width:0;background:var(--c);}'
  +   '#aba-calendario .cal-chip *{display:none;}}';

  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function dois(n){ return (n < 10 ? '0' : '') + n; }

  // ---------- banco (Firebase Realtime Database, por REST) ----------
  function dbBase(){ return String(window.CHAMADOR_DB || '').trim().replace(/\/+$/, ''); }
  function dbAtivo(){ return /^https:\/\/\S+$/.test(dbBase()); }
  function url(caminho){ return dbBase() + '/agenda/' + GRUPO + (caminho ? '/' + caminho : '') + '.json'; }
  async function req(metodo, caminho, corpo){
    var r = await fetch(url(caminho), { method: metodo, body: corpo === undefined ? undefined : JSON.stringify(corpo), cache: 'no-store' });
    if(!r.ok){ var e = new Error('http ' + r.status); e.status = r.status; throw e; }
    return r.json();
  }
  function msgErro(e, acao){
    if(e && (e.status === 401 || e.status === 403)) return 'O banco recusou ' + acao + ' (erro ' + e.status + '). Confira se as novas regras do Firebase foram publicadas (veja o LEIA-ME).';
    if(e && e.status) return 'Falha ' + (acao === 'a gravação' ? 'ao salvar' : 'ao carregar') + ' (erro ' + e.status + ').';
    return 'Sem conexão com o banco. Tente de novo.';
  }

  // lista original (semente), no formato do banco
  function semente(){
    return E.map(function(e, i){
      var o = { id: 's' + (i < 100 ? '0' : '') + dois(i), a: 2027, m: e[0], d: e[1], t: e[2] };
      if(e[3]) o.o = e[3];
      return o;
    });
  }
  function sementeObjeto(){
    var obj = {}; semente().forEach(function(e){ var id = e.id, c = {}; for(var k in e) if(k !== 'id') c[k] = e[k]; obj[id] = c; });
    return obj;
  }
  function limpar(ev){
    var c = { a: ev.a, m: ev.m, d: ev.d, t: ev.t };
    if(ev.o) c.o = ev.o;
    if(ev.t === 'O'){ if(ev.ti) c.ti = ev.ti; if(ev.h) c.h = ev.h; }
    return c;
  }

  function montar(){
    var main = document.querySelector('main');
    if(!main || document.getElementById('aba-calendario')) return;

    var st = document.createElement('style'); st.id = 'calendario-css'; st.textContent = CSS; document.head.appendChild(st);

    var nav = document.createElement('nav'); nav.id = 'cal-abas'; nav.setAttribute('aria-label', 'Abas');
    nav.innerHTML = '<button type="button" class="cal-aba ativa" data-aba="chamador">Chamador</button>'
                  + '<button type="button" class="cal-aba" data-aba="calendario">Calendário</button>';
    main.parentNode.insertBefore(nav, main);

    var sec = document.createElement('section'); sec.id = 'aba-calendario';
    var tipos = Object.keys(T).map(function(k){ return '<option value="' + k + '">' + esc(T[k].n) + '</option>'; }).join('');
    sec.innerHTML = '<div class="cal-wrap">'
      + '<div class="cal-topo"><h2 class="cal-h">Escalas</h2><button type="button" class="cal-primario" id="cal-novo">＋ Novo evento</button></div>'
      + '<p class="cal-sub">Calendário mês a mês da equipe. Toque em um dia para adicionar ou em um evento para editar.</p>'
      + '<div id="cal-aviso"></div>'
      + '<div class="cal-legend" id="cal-legenda"></div>'
      + '<div class="cal-months" id="cal-meses"></div>'
      + '<div class="cal-nav"><button type="button" id="cal-prev12" aria-label="Ano anterior">«</button><button type="button" id="cal-prev" aria-label="Mês anterior">‹</button>'
      +   '<h3 id="cal-mes-titulo"></h3><button type="button" id="cal-next" aria-label="Próximo mês">›</button><button type="button" id="cal-next12" aria-label="Próximo ano">»</button></div>'
      + '<div id="cal-grade"></div><div id="cal-notas"></div><ul class="cal-list" id="cal-lista"></ul>'
      + '<div class="cal-rodape" id="cal-rodape"><button type="button" class="cal-sec" id="cal-baixar">Baixar cópia dos eventos</button>'
      +   '<button type="button" class="cal-sec" id="cal-restaurar">Restaurar lista original</button></div>'
      + '</div>'
      + '<div class="cal-fundo" id="cal-fundo"><div class="cal-modal" role="dialog" aria-modal="true" aria-labelledby="cal-f-titulo">'
      +   '<h4 id="cal-f-titulo">Novo evento</h4>'
      +   '<label for="cal-f-data">Data</label><input type="date" id="cal-f-data">'
      +   '<label for="cal-f-tipo">Tipo</label><select id="cal-f-tipo">' + tipos + '</select>'
      +   '<div id="cal-f-gti"><label for="cal-f-ti">Título do evento</label><input type="text" id="cal-f-ti" maxlength="70" autocomplete="off">'
      +     '<label for="cal-f-h">Horário (opcional)</label><input type="text" id="cal-f-h" maxlength="30" placeholder="ex.: 14h às 16h" autocomplete="off"></div>'
      +   '<label for="cal-f-o" id="cal-f-olabel">Observação (opcional)</label><input type="text" id="cal-f-o" maxlength="150" autocomplete="off">'
      +   '<div class="cal-erro" id="cal-f-erro"></div>'
      +   '<div class="cal-botoes"><button type="button" class="cal-primario" id="cal-f-salvar">Salvar</button>'
      +     '<button type="button" class="cal-cancelar" id="cal-f-cancelar">Cancelar</button>'
      +     '<button type="button" class="cal-apagar" id="cal-f-apagar">Apagar</button></div>'
      + '</div></div>';
    main.parentNode.insertBefore(sec, main.nextSibling);
    function $(id){ return document.getElementById(id); }

    // ---------- estado ----------
    var on = {R:1,H:1,P:1,V:1,O:1}, agora = new Date();
    var ano = ANO_INI, mes = 0;
    if(agora.getFullYear() >= ANO_INI && agora.getFullYear() <= ANO_FIM){ ano = agora.getFullYear(); mes = agora.getMonth(); }
    var eventos = semente(), modo = dbAtivo() ? 'carregando' : 'semBanco', aviso = '', editando = null, ocupado = false;
    var editavel = function(){ return modo === 'banco'; };

    // ---------- carregar do banco ----------
    async function carregar(){
      if(!dbAtivo()){ modo = 'semBanco'; eventos = semente(); aviso = 'Edição desativada: o banco (Firebase) não está configurado. Mostrando a lista original.'; render(); return; }
      try{
        var dados = await req('GET', '');
        if(!dados || (!dados.semeado && !dados.eventos)){            // primeira vez: copia a lista original para o banco
          await req('PATCH', '', { semeado: true, eventos: sementeObjeto() });
          dados = { semeado: true, eventos: sementeObjeto() };
        }
        var lista = dados.eventos || {};
        eventos = Object.keys(lista).map(function(id){ var o = lista[id]; o.id = id; return o; });
        modo = 'banco'; aviso = '';
      }catch(e){
        modo = 'erro'; eventos = semente();
        aviso = msgErro(e, 'o acesso') + ' Mostrando a lista original, só para leitura.';
      }
      render();
    }

    // ---------- helpers de exibição ----------
    function tipo(e){ return T[e.t] || T.O; }
    function chave(e){ return on[e.t] === undefined ? 'O' : e.t; }
    function ev(){ return eventos.filter(function(e){ return e.a === ano && e.m === mes && on[chave(e)]; })
                                 .sort(function(x, y){ return x.d - y.d; }); }
    function lab(e){
      if(e.t === 'H') return 'Hiperdia' + (e.o ? ': ' + e.o : '');
      if(e.t === 'O') return e.ti || 'Evento';
      return tipo(e).s;
    }

    function render(){
      var L = $('cal-legenda');
      L.innerHTML = Object.keys(T).map(function(k){
        return '<button type="button" class="cal-f cal-' + k + '" aria-pressed="' + (on[k] ? 'true' : 'false') + '" data-k="' + k + '">' + esc(T[k].n) + '</button>'; }).join('');
      L.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ var k = b.getAttribute('data-k'); on[k] = on[k] ? 0 : 1; render(); }; });

      var M = $('cal-meses');
      M.innerHTML = MES.map(function(n, i){ return '<button type="button" class="cal-m" data-i="' + i + '"' + (i === mes ? ' aria-current="true"' : '') + '>' + n.slice(0, 3) + '</button>'; }).join('');
      M.querySelectorAll('button').forEach(function(b){ b.onclick = function(){ mes = +b.getAttribute('data-i'); render(); }; });

      $('cal-mes-titulo').textContent = MES[mes] + ' ' + ano;
      $('cal-prev').disabled = (ano === ANO_INI && mes === 0);
      $('cal-prev12').disabled = (ano <= ANO_INI);
      $('cal-next').disabled = (ano === ANO_FIM && mes === 11);
      $('cal-next12').disabled = (ano >= ANO_FIM);
      $('cal-novo').disabled = !editavel();
      $('cal-restaurar').style.display = editavel() ? '' : 'none';
      $('cal-aviso').innerHTML = aviso ? '<p class="cal-aviso' + (modo === 'semBanco' ? ' info' : '') + '">' + esc(aviso) + '</p>' : '';

      var primeiro = new Date(ano, mes, 1).getDay(), dias = new Date(ano, mes + 1, 0).getDate();
      var h = DS.map(function(d){ return '<div class="cal-dow">' + d + '</div>'; }).join('');
      var todos = ev(), i;
      for(i = 0; i < primeiro; i++) h += '<div class="cal-d cal-o"></div>';
      for(var d = 1; d <= dias; d++){
        var hoje = agora.getFullYear() === ano && agora.getMonth() === mes && agora.getDate() === d;
        h += '<div class="cal-d' + (hoje ? ' cal-t' : '') + '" data-dia="' + d + '"><span class="cal-n">' + d + '</span>'
           + todos.filter(function(e){ return e.d === d; }).map(function(e){
               return '<div class="cal-chip cal-' + chave(e) + '" data-id="' + esc(e.id || '') + '" title="' + esc(e.t === 'O' ? (e.ti || 'Evento') : tipo(e).n) + '"><b>' + esc(lab(e)) + '</b></div>'; }).join('')
           + '</div>';
      }
      var resto = (7 - (primeiro + dias) % 7) % 7;
      for(i = 0; i < resto; i++) h += '<div class="cal-d cal-o"></div>';
      $('cal-grade').innerHTML = '<div class="cal-grid' + (editavel() ? ' edita' : '') + '">' + h + '</div>';
      $('cal-notas').innerHTML = (N[ano + '-' + mes] || []).map(function(x){ return '<p class="cal-note">' + esc(x) + '</p>'; }).join('');

      $('cal-lista').innerHTML = todos.length ? todos.map(function(e){
        var t = tipo(e), ex = [];
        if(e.t === 'H'){ if(e.o) ex.push('Equipe: ' + e.o); } else if(e.o) ex.push(e.o);
        if(t.l) ex.push('Local: ' + t.l);
        if(todos.filter(function(o){ return o.d === e.d; }).length > 1) ex.push('Mesmo dia que outra escala');
        var sem = DS[new Date(ano, mes, e.d).getDay()];
        var titulo = e.t === 'O' ? ((e.ti || 'Evento') + (e.h ? ' · ' + e.h : '')) : (t.n + ' · ' + t.h);
        return '<li class="cal-' + chave(e) + '"><div class="cal-dt">' + dois(e.d) + '<small>' + sem + '</small></div>'
             + '<div><div class="cal-tt">' + esc(titulo) + '</div>' + (ex.length ? '<div class="cal-ex">' + esc(ex.join(' · ')) + '</div>' : '') + '</div>'
             + (editavel() && e.id ? '<button type="button" class="cal-ed" data-id="' + esc(e.id) + '">Editar</button>' : '<span></span>') + '</li>';
      }).join('') : '<li class="cal-vazio">Nenhum evento neste mês com os filtros atuais.</li>';
    }

    // ---------- navegação ----------
    function irPara(a, m){ if(a < ANO_INI || a > ANO_FIM) return; ano = a; mes = m; render(); }
    $('cal-prev').onclick   = function(){ irPara(mes === 0 ? ano - 1 : ano, mes === 0 ? 11 : mes - 1); };
    $('cal-next').onclick   = function(){ irPara(mes === 11 ? ano + 1 : ano, mes === 11 ? 0 : mes + 1); };
    $('cal-prev12').onclick = function(){ irPara(ano - 1, mes); };
    $('cal-next12').onclick = function(){ irPara(ano + 1, mes); };

    // ---------- janela de adicionar / editar ----------
    var fundo = $('cal-fundo');
    function ajustarCampos(){
      var t = $('cal-f-tipo').value;
      $('cal-f-gti').style.display = (t === 'O') ? '' : 'none';
      $('cal-f-olabel').textContent = (t === 'H') ? 'Equipe (ex.: Ilma e Sandra)' : 'Observação (opcional)';
    }
    $('cal-f-tipo').onchange = ajustarCampos;
    function abrirForm(e, dataPadrao){
      editando = e || null;
      $('cal-f-titulo').textContent = e ? 'Editar evento' : 'Novo evento';
      var a = e ? e.a : dataPadrao.a, m = e ? e.m : dataPadrao.m, d = e ? e.d : dataPadrao.d;
      $('cal-f-data').value = a + '-' + dois(m + 1) + '-' + dois(d);
      $('cal-f-tipo').value = e ? (T[e.t] ? e.t : 'O') : 'R';
      $('cal-f-ti').value = e && e.ti ? e.ti : '';
      $('cal-f-h').value = e && e.h ? e.h : '';
      $('cal-f-o').value = e && e.o ? e.o : '';
      $('cal-f-erro').textContent = '';
      $('cal-f-apagar').style.display = e ? '' : 'none';
      ajustarCampos();
      fundo.classList.add('aberto');
      $('cal-f-data').focus();
    }
    function fecharForm(){ fundo.classList.remove('aberto'); editando = null; }
    $('cal-f-cancelar').onclick = fecharForm;
    fundo.addEventListener('click', function(ev2){ if(ev2.target === fundo) fecharForm(); });

    function diaPadrao(){
      var hojeAqui = (agora.getFullYear() === ano && agora.getMonth() === mes);
      return { a: ano, m: mes, d: hojeAqui ? agora.getDate() : 1 };
    }
    $('cal-novo').onclick = function(){ if(editavel()) abrirForm(null, diaPadrao()); };

    $('cal-grade').addEventListener('click', function(ev2){
      if(!editavel()) return;
      var chip = ev2.target.closest ? ev2.target.closest('.cal-chip') : null;
      if(chip){ var achado = eventos.filter(function(e){ return e.id === chip.getAttribute('data-id'); })[0]; if(achado) abrirForm(achado); return; }
      var cel = ev2.target.closest ? ev2.target.closest('.cal-d[data-dia]') : null;
      if(cel) abrirForm(null, { a: ano, m: mes, d: +cel.getAttribute('data-dia') });
    });
    $('cal-lista').addEventListener('click', function(ev2){
      var b = ev2.target.closest ? ev2.target.closest('.cal-ed') : null; if(!b) return;
      var achado = eventos.filter(function(e){ return e.id === b.getAttribute('data-id'); })[0]; if(achado) abrirForm(achado);
    });

    async function comOcupado(fn){
      if(ocupado) return; ocupado = true;
      var botoes = fundo.querySelectorAll('button'); botoes.forEach(function(b){ b.disabled = true; });
      try{ await fn(); }finally{ ocupado = false; botoes.forEach(function(b){ b.disabled = false; }); }
    }
    $('cal-f-salvar').onclick = function(){
      var v = $('cal-f-data').value, t = $('cal-f-tipo').value, erro = $('cal-f-erro');
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
      if(!m){ erro.textContent = 'Escolha a data.'; return; }
      var novo = { a: +m[1], m: +m[2] - 1, d: +m[3], t: t, o: $('cal-f-o').value.trim() };
      var chk = new Date(novo.a, novo.m, novo.d);
      if(chk.getFullYear() !== novo.a || chk.getMonth() !== novo.m || chk.getDate() !== novo.d){ erro.textContent = 'Data inválida.'; return; }
      if(novo.a < ANO_INI || novo.a > ANO_FIM){ erro.textContent = 'Use datas entre ' + ANO_INI + ' e ' + ANO_FIM + '.'; return; }
      if(t === 'O'){
        novo.ti = $('cal-f-ti').value.trim(); novo.h = $('cal-f-h').value.trim();
        if(!novo.ti){ erro.textContent = 'Digite o título do evento.'; return; }
      }
      erro.textContent = '';
      comOcupado(async function(){
        try{
          if(editando && editando.id) await req('PUT', 'eventos/' + editando.id, limpar(novo));
          else await req('POST', 'eventos', limpar(novo));
          ano = novo.a; mes = novo.m;                      // mostra o mês do evento salvo
          fecharForm(); await carregar();
        }catch(e){ erro.textContent = msgErro(e, 'a gravação'); }
      });
    };
    $('cal-f-apagar').onclick = function(){
      if(!editando || !editando.id) return;
      if(!window.confirm('Apagar este evento?')) return;
      comOcupado(async function(){
        try{ await req('DELETE', 'eventos/' + editando.id); fecharForm(); await carregar(); }
        catch(e){ $('cal-f-erro').textContent = msgErro(e, 'a gravação'); }
      });
    };

    // ---------- cópia e restauração ----------
    $('cal-baixar').onclick = function(){
      var blob = new Blob([JSON.stringify(eventos, null, 2)], { type: 'application/json' });
      var link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'eventos-calendario.json';
      document.body.appendChild(link); link.click(); document.body.removeChild(link);
    };
    $('cal-restaurar').onclick = async function(){
      if(!editavel()) return;
      if(!window.confirm('Restaurar a lista original?\n\nTodos os eventos adicionados ou alterados serão perdidos.')) return;
      try{ await req('PUT', '', { semeado: true, eventos: sementeObjeto() }); await carregar(); }
      catch(e){ aviso = msgErro(e, 'a gravação'); render(); }
    };

    // ---------- troca de aba ----------
    nav.addEventListener('click', function(e){
      var b = e.target.closest ? e.target.closest('.cal-aba') : null; if(!b) return;
      var cal = b.getAttribute('data-aba') === 'calendario';
      var abas = nav.querySelectorAll('.cal-aba');
      for(var i = 0; i < abas.length; i++) abas[i].classList.toggle('ativa', abas[i] === b);
      main.style.display = cal ? 'none' : '';
      sec.style.display = cal ? 'block' : 'none';
      if(cal) carregar();                                   // sempre mostra o que está no banco agora
    });
    // atualiza sozinho a cada minuto enquanto a aba está aberta (e nenhuma janela de edição)
    setInterval(function(){ if(sec.style.display === 'block' && modo === 'banco' && !fundo.classList.contains('aberto') && !ocupado) carregar(); }, 60000);

    render();
    carregar();
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();
})();

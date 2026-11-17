"use strict";
/* Criador de aventura: temas por prioridade, pontos de virada e criador de personagem.
   Usa as mesmas listas de tramas (fios) e personagens do resto do site. */

/* ---------- Renderização ---------- */
function renderTemas(){
  $("#temaList").innerHTML = S.temas.map((k, i) => `
    <li>
      <span class="slot">${esc(FAIXA_TEMA[i])}</span>
      <span class="txt"><b>${i + 1}º · ${esc(TEMAS[k])}</b><small>${esc(TEMA_DESC[k])}</small></span>
      <button class="xbtn" data-tema-up="${i}" ${i === 0 ? "disabled" : ""} aria-label="Subir ${esc(TEMAS[k])}">↑</button>
      <button class="xbtn" data-tema-down="${i}" ${i === 4 ? "disabled" : ""} aria-label="Descer ${esc(TEMAS[k])}">↓</button>
    </li>`).join("");
}
function renderSeletorTrama(){
  const sel = $("#tramaSel"); if (!sel) return;
  const atual = sel.value;
  sel.innerHTML = `<option value="sortear">Sortear (d10: 1–2 nova, 3–10 da lista)</option><option value="nova">Criar uma trama nova</option>`
    + S.fios.map((f, i) => `<option value="${i}">${esc(f.texto)}</option>`).join("");
  if ([...sel.options].some(o => o.value === atual)) sel.value = atual;
}
function renderViradas(){
  $("#viradaNum").textContent = S.viradas.length + 1;
  const v = S.viradas.slice().reverse();
  $("#viradaLista").innerHTML = v.length ? v.map(x => `
    <li><b>${x.numero}. ${esc(x.trama)}</b> <span class="when">cena ${x.cena}</span>
      <span class="trail">${x.pontos.filter(p => p.especial !== "nada").map(p => esc(p.nome)).join(" → ")}</span></li>`).join("")
    : `<li class="empty">Nenhum ponto de virada ainda. Gere o primeiro para começar a história.</li>`;
}
function renderCriador(){
  renderTemas(); renderSeletorTrama(); renderViradas();
  $("#reforcar").checked = S.reforcar;
}

/* ---------- Sorteios ---------- */
async function sortearTema(n){
  const [r] = await roll(1, 10, `Ponto ${n}: tema (d10)`);
  let pos, txt = `d10 · ${r}`;
  if (r <= 4) pos = 0; else if (r <= 7) pos = 1; else if (r <= 9) pos = 2;
  else { const [r2] = await roll(1, 2, `Ponto ${n}: 4º ou 5º tema (d2)`); pos = 2 + r2; txt += ` · d2 · ${r2}`; }
  return {tema: S.temas[pos], dados: txt};
}
async function novaTrama(r){
  const a = await pick(T.acao, "Nova trama: ação"), t = await pick(T.tema, "Nova trama: tema");
  const texto = `${a.v} + ${t.v}`;
  S.fios.push({texto, peso: 1});
  return {i: S.fios.length - 1, texto, nova: true, itens: [{
    rotulo: "Trama nova", valor: texto,
    detalhe: "Entrou na lista de tramas. Use ✎ na lista para dar um nome a ela.",
    dados: (r ? `d10 · ${r} · ` : "") + `d100 · ${a.r} · ${t.r}`
  }]};
}
async function escolherTrama(modo){
  if (modo === "nova" || !S.fios.length) return novaTrama(null);
  if (modo !== "sortear"){
    const i = +modo, f = S.fios[i];
    if (f) return {i, texto: f.texto, nova: false, itens: [{rotulo: "Trama", valor: f.texto, detalhe: "Escolhida por você."}]};
  }
  const [r] = await roll(1, 10, "Trama: 1–2 nova, 3–10 da lista");
  if (r <= 2) return novaTrama(r);
  const p = await pickPonderado(S.fios, "Qual trama da lista");
  return {i: p.i, texto: p.v, nova: false, itens: [{rotulo: "Trama", valor: p.v, dados: `d10 · ${r}` + (p.d ? ` · d${p.d} · ${p.r}` : "")}]};
}

async function criarPersonagem(){
  const papel = await pick(T.profissao, "Personagem: papel");
  const jeito = await pick(T.traco, "Personagem: jeito");
  const apar = await pick(T.adjetivo, "Personagem: aparência");
  const esp = await pick(TRACO_ESPECIAL, "Personagem: traço especial");
  const mot = await pick(T.motivacao, "Personagem: motivação");
  const rel = await pick(RELACAO, "Personagem: relação com você");
  const nome = gerarNome();
  return {
    nome, texto: `${nome} (${lowerFirst(papel.v)})`,
    itens: [{rotulo: "Nome", valor: nome, dados: "site"}, item("Papel", papel), item("Jeito", jeito), item("Aparência", apar),
      item("Traço especial", esp), item("Motivação", mot), item("Relação com você", rel)]
  };
}
async function escolherPersonagem(usados, n){
  const novo = async r => {
    const c = await criarPersonagem();
    S.personagens.push({texto: c.texto, peso: 1});
    return {i: S.personagens.length - 1, texto: c.texto, novo: true, itens: c.itens, dados: r ? `d10 · ${r}` : ""};
  };
  if (!S.personagens.length) return novo(null);
  const [r] = await roll(1, 10, `Ponto ${n}: personagem (1–3 novo, 4–10 da lista)`);
  if (r <= 3) return novo(r);
  let p = await pickPonderado(S.personagens, `Ponto ${n}: qual personagem`);
  if (usados.has(p.i)){
    const livres = S.personagens.map((_, i) => i).filter(i => !usados.has(i));
    if (livres.length){ const i = livres[rng(livres.length) - 1]; p = {i, v: S.personagens[i].texto}; }
  }
  return {i: p.i, texto: p.v, novo: false, dados: `d10 · ${r}` + (p.d ? ` · d${p.d} · ${p.r}` : "")};
}
const reforcar = it => { if (it) it.peso = Math.min(PESO_MAX, (it.peso || 1) + 1); };

/* ---------- Ponto de virada ---------- */
async function gerarVirada(modo, alvo){
  await emLote(async () => {
    const trama = await escolherTrama(modo);
    const pontos = [], novos = [], envolvidos = new Set();
    for (let n = 1; n <= 5; n++){
      const tm = await sortearTema(n);
      let p;
      for (;;){
        p = await pick(PONTOS[tm.tema], `Ponto ${n}: ${TEMAS[tm.tema]}${trama.nova ? " (Conclusão não vale para trama nova)" : ""}`);
        if (p.v[3] === "conclusao" && trama.nova) continue;
        break;
      }
      const [nome, descricao, qtd, especial] = p.v;
      const ponto = {n, tema: tm.tema, nome, descricao, personagens: [], dados: `${tm.dados} · d100 · ${p.r}`};
      if (especial) ponto.especial = especial;
      const usados = new Set();
      for (let k = 0; k < qtd; k++){
        const pe = await escolherPersonagem(usados, n);
        usados.add(pe.i);
        if (pe.novo) novos.push(pe); else envolvidos.add(pe.i);
        ponto.personagens.push(pe.texto);
        if (pe.dados) ponto.dados += ` · ${pe.dados}`;
      }
      pontos.push(ponto);
    }
    if (S.reforcar){
      if (!trama.nova) reforcar(S.fios[trama.i]);
      envolvidos.forEach(i => reforcar(S.personagens[i]));
    }
    const numero = S.viradas.length + 1, id = novoId();
    S.viradas.push({id, quando: agoraISO(), cena: S.cena, numero, trama: trama.texto, tramaNova: trama.nova,
      pontos: pontos.map(({dados, ...resto}) => resto)});
    for (const pe of novos) registrar("personagem", "Personagem novo: " + pe.texto, pe.itens);
    registrar("virada", `Ponto de virada ${numero}: ${trama.texto}`, [
      ...trama.itens,
      ...pontos.map(p => ({rotulo: `${p.n} · ${TEMAS[p.tema]}`, valor: p.nome,
        detalhe: p.descricao + (p.personagens.length ? ` Envolve: ${p.personagens.join("; ")}.` : ""), dados: p.dados}))
    ], {viradaId: id});
    salvar(); renderListas(); renderViradas();
    $(alvo).innerHTML = viradaHTML(numero, trama, pontos, novos);
  });
}
function viradaHTML(numero, trama, pontos, novos){
  const conclui = pontos.some(p => p.especial === "conclusao");
  return `<div class="virada">
    <div><p class="lab">Ponto de virada ${numero} · cena ${S.cena}</p><h3 class="result-title">${esc(trama.texto)}</h3></div>
    ${linhasHTML(trama.itens)}
    <ol class="beats">${pontos.map(p => `
      <li class="beat${p.especial ? " esp-" + p.especial : ""}">
        <span class="tchip tc-${p.tema}">${esc(TEMAS[p.tema])}</span>
        <div><b>${esc(p.nome)}</b><p>${esc(p.descricao)}</p>${p.personagens.length ? `<p class="who">Envolve: ${esc(p.personagens.join("; "))}</p>` : ""}</div>
        <span class="die">${esc(p.dados)}</span>
      </li>`).join("")}</ol>
    ${novos.length ? `<div class="novos"><h4>Personagens novos, já na lista</h4>${novos.map(pe => `<div><p class="lab" style="margin:8px 0 0">${esc(pe.texto)}</p>${linhasHTML(pe.itens)}</div>`).join("")}</div>` : ""}
    <p class="rule">Leia os pontos em ordem, como uma sequência de acontecimentos ligada à trama. Pule ou reinterprete o que não fizer sentido e use o oráculo para preencher os detalhes.</p>
    ${conclui ? `<div class="hstack"><button class="btn small" data-concluir="${esc(trama.texto)}">Encerrar esta trama e tirá-la da lista</button></div>` : ""}
  </div>`;
}

async function criarPersonagemAvulso(){
  await emLote(async () => {
    const c = await criarPersonagem();
    const add = $("#addPers").checked;
    if (add){ S.personagens.push({texto: c.texto, peso: 1}); salvar(); renderListas(); }
    $("#persOut").innerHTML = `<div class="panel" style="background:var(--paper)"><h3 class="result-title">${esc(c.nome)}</h3>${linhasHTML(c.itens)}${add ? `<p class="rule" style="margin-top:8px">Adicionado à lista de personagens.</p>` : ""}</div>`;
    registrar("personagem", "Personagem novo: " + c.texto, c.itens);
  });
}

/* ---------- Ligações ---------- */
function ligarCriador(){
  $("#temaList").addEventListener("click", e => {
    const up = e.target.closest("[data-tema-up]"), dn = e.target.closest("[data-tema-down]");
    const i = up ? +up.dataset.temaUp : dn ? +dn.dataset.temaDown : null;
    if (i === null) return;
    const j = up ? i - 1 : i + 1;
    if (j < 0 || j > 4) return;
    [S.temas[i], S.temas[j]] = [S.temas[j], S.temas[i]];
    salvar(); renderTemas();
    const alvo = $(`[data-tema-${up ? "up" : "down"}="${j}"]`) || $(`[data-tema-${up ? "down" : "up"}="${j}"]`);
    if (alvo) alvo.focus();
  });
  $("#temaShuffle").onclick = () => {
    for (let i = S.temas.length - 1; i > 0; i--){ const j = rng(i + 1) - 1; [S.temas[i], S.temas[j]] = [S.temas[j], S.temas[i]]; }
    salvar(); renderTemas();
  };
  $("#reforcar").addEventListener("change", e => { S.reforcar = e.target.checked; salvar(); });
  $("#viradaBtn").onclick = seguro(() => gerarVirada($("#tramaSel").value, "#viradaOut"));
  $("#persBtn").onclick = seguro(criarPersonagemAvulso);
  $("#sceneVirada").onclick = seguro(() => gerarVirada("sortear", "#sceneViradaOut"));
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-concluir]"); if (!b) return;
    const txt = b.dataset.concluir, i = S.fios.findIndex(f => f.texto === txt);
    if (i >= 0) S.fios.splice(i, 1);
    registrar("lista", "Trama encerrada", [{rotulo: "Trama", valor: txt}]);
    salvar(); renderListas();
    b.disabled = true; b.textContent = "Trama encerrada";
  });
}

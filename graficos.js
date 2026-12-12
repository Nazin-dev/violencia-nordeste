// Gráficos da página, desenhados com D3 a partir dos CSVs que o notebook gera em dados/graficos/.
// Nenhum número é digitado aqui: tudo vem dos arquivos do notebook.
(function () {
  const f1 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const f0 = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
  const sinal = (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + f0.format(Math.abs(v)) + "%";
  const COR = { destaque: "#e0601f", resto: "#6b6b6b", escuro: "#4d4d4d", claro: "#b3b3b3" };
  const GRUPOS = [
    { col: "Metrópoles e capitais regionais", nome: "Metrópoles e capitais", curto: "Metrópoles", cor: COR.escuro },
    { col: "Centros sub-regionais e de zona", nome: "Centros sub-regionais", curto: "Sub-regionais", cor: COR.claro },
    { col: "Centros locais", nome: "Centros locais", curto: "Centros locais", cor: COR.destaque },
  ];
  const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Dica que segue o mouse (ou o dedo)
  const dica = d3.select("body").append("div").attr("class", "dica").attr("role", "status");
  function mostrar(ev, html) {
    dica.html(html).style("opacity", 1);
    const w = dica.node().offsetWidth, h = dica.node().offsetHeight;
    let x = ev.clientX + 14, y = ev.clientY + 14;
    if (x + w > innerWidth - 8) x = ev.clientX - w - 14;
    if (y + h > innerHeight - 8) y = ev.clientY - h - 14;
    dica.style("left", Math.max(8, x) + "px").style("top", Math.max(8, y) + "px");
  }
  const esconder = () => dica.style("opacity", 0);

  // Anima só na primeira vez que o gráfico aparece na tela
  const jaVisto = new Set();
  function quandoVisivel(el, fazer) {
    if (reduzir || jaVisto.has(el)) return fazer(false);
    const ob = new IntersectionObserver((ents) => {
      if (ents.some((e) => e.isIntersecting)) { ob.disconnect(); jaVisto.add(el); fazer(true); }
    }, { threshold: 0.35 });
    ob.observe(el);
  }

  function base(sel, alturaLarga, alturaEstreita) {
    const el = document.querySelector(sel);
    d3.select(el).selectAll("*").remove();
    const W = el.clientWidth, estreito = W < 560;
    const H = estreito ? alturaEstreita : alturaLarga;
    const svg = d3.select(el).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("width", W).attr("height", H);
    return { el, svg, W, H, estreito };
  }

  // ---------- Linhas no tempo (quadros 2 e 5) ----------
  function linhas(sel, csv, series, anotacoes, yMax) {
    const { el, svg, W, H, estreito } = base(sel, 380, 320);
    const m = { t: 14, r: estreito ? 92 : 150, b: estreito ? 30 : 46, l: 36 };
    const dados = csv.map((d) => {
      const o = { ano: +d.ano, janela: d["anos da média"] };
      series.forEach((s) => (o[s.col] = +d[s.col]));
      return o;
    });
    const anos = dados.map((d) => d.ano);
    const x = d3.scaleLinear().domain(d3.extent(anos)).range([m.l, W - m.r]);
    const y = d3.scaleLinear().domain([0, yMax]).nice().range([H - m.b, m.t]);

    svg.append("g").attr("class", "grade").selectAll("line").data(y.ticks(5)).join("line")
      .attr("x1", m.l).attr("x2", W - m.r).attr("y1", y).attr("y2", y);
    svg.append("g").attr("class", "eixo").attr("transform", `translate(${m.l - 6},0)`)
      .call(d3.axisLeft(y).ticks(5).tickSize(0).tickFormat((v) => f0.format(v)));
    const passos = estreito ? anos.filter((a) => (a - anos[0]) % 6 === 0) : anos;
    const ex = svg.append("g").attr("class", "eixo").attr("transform", `translate(0,${H - m.b + 6})`)
      .call(d3.axisBottom(x).tickValues(passos).tickSize(0).tickFormat(d3.format("d")));
    if (!estreito) ex.selectAll("text").attr("transform", "rotate(-90)").attr("text-anchor", "end").attr("dx", "-0.4em").attr("dy", "-0.55em");

    const linha = (col) => d3.line().x((d) => x(d.ano)).y((d) => y(d[col]));
    const fim = dados[dados.length - 1];
    const caminhos = series.map((s) =>
      svg.append("path").datum(dados).attr("fill", "none").attr("stroke", s.cor).attr("stroke-width", 2.8)
        .attr("stroke-linejoin", "round").attr("d", linha(s.col)));

    // Rótulos no fim das linhas, sem sobreposição
    const rot = series.map((s) => ({ s, y: y(fim[s.col]) })).sort((a, b) => a.y - b.y);
    for (let i = 1; i < rot.length; i++) if (rot[i].y - rot[i - 1].y < 17) rot[i].y = rot[i - 1].y + 17;
    rot.forEach(({ s, y: yy }) => {
      svg.append("circle").attr("cx", x(fim.ano)).attr("cy", y(fim[s.col])).attr("r", 4.5)
        .attr("fill", "#fff").attr("stroke", s.cor).attr("stroke-width", 2);
      svg.append("text").attr("class", "rotulo").attr("x", x(fim.ano) + 10).attr("y", yy).attr("dy", "0.35em")
        .attr("fill", s.cor).text(estreito ? s.curto : s.nome);
    });

    // Anotações (ponto preto e texto com fio)
    const camadaAnot = svg.append("g").attr("class", "anotacao");
    (typeof anotacoes === "function" ? anotacoes(estreito) : anotacoes).forEach((a) => {
      const px = x(a.ano), py = y(a.valor), tx = x(a.texto[0]), ty = y(a.texto[1]);
      const [fx, fy] = a.fio ? [x(a.fio[0]), y(a.fio[1])] : [tx, ty + (ty < py ? 6 : -14)];
      camadaAnot.append("line").attr("x1", px).attr("y1", py).attr("x2", fx).attr("y2", fy);
      camadaAnot.append("circle").attr("cx", px).attr("cy", py).attr("r", 4.5).attr("fill", "#141414");
      const t = camadaAnot.append("text").attr("x", tx).attr("y", ty).attr("text-anchor", a.ancora || "start");
      a.linhas.forEach((l, i) => t.append("tspan").attr("x", tx).attr("dy", i ? "1.25em" : 0).text(l));
    });

    // Passar o mouse: régua vertical e valores do ano
    const regua = svg.append("g").style("display", "none");
    regua.append("line").attr("class", "regua").attr("y1", m.t).attr("y2", H - m.b);
    const pontos = series.map((s) => regua.append("circle").attr("r", 4.5).attr("fill", s.cor).attr("stroke", "#fff").attr("stroke-width", 1.5));
    svg.append("rect").attr("x", m.l).attr("y", m.t).attr("width", W - m.l - m.r).attr("height", H - m.t - m.b)
      .attr("fill", "transparent").style("touch-action", "pan-y")
      .on("pointermove pointerdown", (ev) => {
        const [mx] = d3.pointer(ev);
        const ano = Math.round(x.invert(mx));
        const d = dados.find((e) => e.ano === ano);
        if (!d) return;
        regua.style("display", null).select("line").attr("x1", x(ano)).attr("x2", x(ano));
        series.forEach((s, i) => pontos[i].attr("cx", x(ano)).attr("cy", y(d[s.col])));
        const ordem = [...series].sort((a, b) => d[b.col] - d[a.col]);
        mostrar(ev, `<b>${d.janela}</b>` + (d.ano === anos[anos.length - 1] ? " <span>(2025 preliminar)</span>" : "") +
          ordem.map((s) => `<div><i style="background:${s.cor}"></i>${s.nome}: <b>${f1.format(d[s.col])}</b></div>`).join(""));
      })
      .on("pointerleave", () => { regua.style("display", "none"); esconder(); });

    quandoVisivel(el, (animar) => {
      if (!animar) return;
      caminhos.forEach((p) => {
        const n = p.node().getTotalLength();
        p.attr("stroke-dasharray", `${n} ${n}`).attr("stroke-dashoffset", n)
          .transition().duration(1600).ease(d3.easeCubicInOut).attr("stroke-dashoffset", 0)
          .on("end", () => p.attr("stroke-dasharray", null));
      });
      camadaAnot.attr("opacity", 0).transition().delay(1300).duration(500).attr("opacity", 1);
    });
  }

  // ---------- Barras de variação (quadro 3) ----------
  function barrasVariacao(sel, csv) {
    const { el, svg, W, H, estreito } = base(sel, 220, 250);
    const [ini, fim] = csv.columns.slice(1, 3);
    const dados = csv.map((d) => {
      const g = GRUPOS.find((g) => g.col === d.grupo);
      return { ...g, ini: +d[ini], fim: +d[fim], v: +d["variação (%)"] };
    }).sort((a, b) => b.v - a.v);
    const m = { t: estreito ? 22 : 8, r: estreito ? 14 : 16, b: 30, l: estreito ? 8 : 168 };
    const y = d3.scaleBand().domain(dados.map((d) => d.nome)).range([m.t, H - m.b]).padding(estreito ? 0.55 : 0.32);
    const x = d3.scaleLinear().domain([0, d3.max(dados, (d) => d.v) * (estreito ? 1.25 : 1.55)]).range([m.l, W - m.r]);
    svg.append("g").attr("class", "grade").selectAll("line").data(x.ticks(5)).join("line")
      .attr("x1", x).attr("x2", x).attr("y1", m.t - 4).attr("y2", H - m.b);
    svg.append("g").attr("class", "eixo").attr("transform", `translate(0,${H - m.b + 6})`)
      .call(d3.axisBottom(x).ticks(5).tickSize(0).tickFormat((v) => f0.format(v) + "%"));
    const g = svg.append("g").selectAll("g").data(dados).join("g");
    g.append("text").attr("class", "categoria").attr("x", estreito ? m.l : m.l - 10)
      .attr("y", (d) => (estreito ? y(d.nome) - 6 : y(d.nome) + y.bandwidth() / 2)).attr("dy", estreito ? 0 : "0.35em")
      .attr("text-anchor", estreito ? "start" : "end").text((d) => d.nome);
    const barras = g.append("rect").attr("x", x(0)).attr("y", (d) => y(d.nome)).attr("height", y.bandwidth())
      .attr("width", (d) => x(d.v) - x(0)).attr("fill", (d) => d.cor).attr("rx", 2);
    const valores = g.append("text").attr("class", "valor").attr("x", (d) => x(d.v) + 8)
      .attr("y", (d) => y(d.nome) + y.bandwidth() / 2).attr("dy", "0.35em")
      .attr("font-weight", (d) => (d.col === "Centros locais" ? 700 : 400))
      .text((d) => sinal(d.v) + (estreito ? "" : `   (${f1.format(d.ini)} → ${f1.format(d.fim)})`));
    g.on("pointermove pointerdown", (ev, d) => mostrar(ev,
      `<b>${d.nome}</b><div>${ini}: <b>${f1.format(d.ini)}</b> por 100 mil</div><div>${fim}: <b>${f1.format(d.fim)}</b> por 100 mil</div><div>Variação: <b>${sinal(d.v)}</b></div>`))
      .on("pointerleave", esconder);
    quandoVisivel(el, (animar) => {
      if (!animar) return;
      barras.attr("width", 0).transition().duration(1000).delay((d, i) => i * 150).ease(d3.easeCubicOut).attr("width", (d) => x(d.v) - x(0));
      valores.attr("opacity", 0).transition().delay((d, i) => 700 + i * 150).duration(400).attr("opacity", 1);
    });
  }

  // ---------- Barras empilhadas (quadro 4) ----------
  function empilhadas(sel, csv) {
    const { el, svg, W, H, estreito } = base(sel, 170, 190);
    const m = { t: 6, r: 10, b: 30, l: estreito ? 8 : 92 };
    const linhasQ = csv.map((d) => ({ anos: d.anos, partes: GRUPOS.map((g) => ({ ...g, v: +d[g.col] })) }));
    const y = d3.scaleBand().domain(linhasQ.map((d) => d.anos)).range([m.t + (estreito ? 18 : 0), H - m.b]).padding(estreito ? 0.5 : 0.28);
    const x = d3.scaleLinear().domain([0, 100]).range([m.l, W - m.r]);
    svg.append("g").attr("class", "eixo").attr("transform", `translate(0,${H - m.b + 6})`)
      .call(d3.axisBottom(x).ticks(5).tickSize(0).tickFormat((v) => v + "%"));
    const segs = [];
    linhasQ.forEach((l) => {
      svg.append("text").attr("class", "categoria").attr("x", estreito ? m.l : m.l - 10)
        .attr("y", estreito ? y(l.anos) - 6 : y(l.anos) + y.bandwidth() / 2).attr("dy", estreito ? 0 : "0.35em")
        .attr("text-anchor", estreito ? "start" : "end").text(l.anos);
      let acum = 0;
      l.partes.forEach((p) => {
        const s = { ...p, x0: acum, anos: l.anos }; acum += p.v; segs.push(s);
      });
    });
    const gs = svg.append("g").selectAll("g").data(segs).join("g");
    const rects = gs.append("rect").attr("y", (d) => y(d.anos)).attr("height", y.bandwidth())
      .attr("x", (d) => x(d.x0)).attr("width", (d) => x(d.x0 + d.v) - x(d.x0)).attr("fill", (d) => d.cor)
      .attr("stroke", "#fff").attr("stroke-width", 1.5);
    const txt = gs.append("text").attr("class", "dentro").attr("x", (d) => x(d.x0 + d.v / 2)).attr("y", (d) => y(d.anos) + y.bandwidth() / 2)
      .attr("dy", "0.35em").attr("text-anchor", "middle").attr("fill", (d) => (d.cor === COR.claro ? "#141414" : "#fff"))
      .text((d) => (x(d.x0 + d.v) - x(d.x0) > 34 ? f0.format(d.v) + "%" : ""));
    gs.on("pointermove pointerdown", (ev, d) => mostrar(ev, `<b>${d.nome}</b><div>${d.anos}: <b>${f1.format(d.v)}%</b> das mortes por agressão do Nordeste</div>`))
      .on("pointerleave", esconder);
    quandoVisivel(el, (animar) => {
      if (!animar) return;
      rects.attr("width", 0).attr("x", x(0)).transition().duration(900).delay((d, i) => (i % 3) * 120)
        .attr("x", (d) => x(d.x0)).attr("width", (d) => x(d.x0 + d.v) - x(d.x0));
      txt.attr("opacity", 0).transition().delay(900).duration(300).attr("opacity", 1);
    });
  }

  // ---------- Mapa (quadro 6) ----------
  const FAIXAS = [
    { nome: "zero", teste: (v) => v === 0, cor: "#f2f2f2" },
    { nome: "até 10", teste: (v) => v > 0 && v <= 10, cor: d3.interpolateOranges(0.2) },
    { nome: "10 a 20", teste: (v) => v > 10 && v <= 20, cor: d3.interpolateOranges(0.4) },
    { nome: "20 a 40", teste: (v) => v > 20 && v <= 40, cor: d3.interpolateOranges(0.6) },
    { nome: "40 a 60", teste: (v) => v > 40 && v <= 60, cor: d3.interpolateOranges(0.8) },
    { nome: "60 ou mais", teste: (v) => v > 60, cor: d3.interpolateOranges(1.0) },
  ];
  const corDe = (v) => (v == null || isNaN(v) ? "#fff" : FAIXAS.find((f) => f.teste(v)).cor);
  let janelaMapa = null;

  function mapa(sel, csv, mun, uf) {
    const caixa = document.querySelector(sel);
    const janelas = csv.columns.slice(3, 5);
    if (!janelaMapa) janelaMapa = janelas[1];
    const taxa = new Map(csv.map((d) => [d.cod7, { nome: d.municipio, uf: d.uf, [janelas[0]]: d[janelas[0]] === "" ? null : +d[janelas[0]], [janelas[1]]: d[janelas[1]] === "" ? null : +d[janelas[1]] }]));
    const acima = (j) => Math.round((100 * csv.filter((d) => d[j] !== "" && +d[j] > 20).length) / csv.length);

    const area = caixa.querySelector(".mapa-area");
    d3.select(area).selectAll("*").remove();
    const W = area.clientWidth, H = Math.min(Math.round(W * 1.12), 580);
    const svg = d3.select(area).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("width", W).attr("height", H);
    const NORONHA = "2605459";
    const feicoes = mun.features.filter((f) => f.properties.codarea !== NORONHA);
    const proj = d3.geoIdentity().reflectY(true).fitSize([W, H], { type: "FeatureCollection", features: feicoes });
    const caminho = d3.geoPath(proj);
    const munis = svg.append("g").selectAll("path").data(feicoes).join("path").attr("class", "mun").attr("d", caminho)
      .attr("fill", (f) => corDe(taxa.get(f.properties.codarea)?.[janelaMapa]));
    // Contorno dos estados sem as ilhas oceânicas (Fernando de Noronha), que ficam fora do quadro
    const semIlhas = uf.features.map((f) => {
      if (f.geometry.type !== "MultiPolygon") return f;
      const polys = f.geometry.coordinates.filter((p) => d3.min(p[0], (c) => c[0]) < -34);
      return { ...f, geometry: { type: "MultiPolygon", coordinates: polys } };
    });
    svg.append("g").selectAll("path").data(semIlhas).join("path").attr("d", caminho).attr("class", "uf");
    const destaque = svg.append("path").attr("class", "mun-destaque");
    munis.on("pointermove pointerdown", function (ev, f) {
      const t = taxa.get(f.properties.codarea);
      destaque.attr("d", caminho(f));
      const linha = (j) => `<div>${j}: <b>${t[j] == null ? "sem dado" : f1.format(t[j])}</b>${j === janelaMapa ? " ◀" : ""}</div>`;
      mostrar(ev, `<b>${t.nome} (${t.uf})</b>${linha(janelas[0])}${linha(janelas[1])}<span>mortes por 100 mil habitantes, 3 anos somados</span>`);
    }).on("pointerleave", () => { destaque.attr("d", null); esconder(); });

    // Botões das duas pontas da série e contagem
    const resumo = caixa.querySelector(".mapa-resumo");
    function aplicar(j, animar) {
      janelaMapa = j;
      caixa.querySelectorAll(".botoes button").forEach((b) => b.classList.toggle("ativo", b.dataset.j === j));
      (animar && !reduzir ? munis.transition().duration(700) : munis).attr("fill", (f) => corDe(taxa.get(f.properties.codarea)?.[j]));
      resumo.innerHTML = `Em <b>${j}</b>, <b class="laranja">${acima(j)}%</b> dos municípios tinham mais de 20 mortes por 100 mil.`;
    }
    const botoes = caixa.querySelector(".botoes");
    botoes.innerHTML = janelas.map((j) => `<button type="button" data-j="${j}">${j}</button>`).join("");
    botoes.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => aplicar(b.dataset.j, true)));
    aplicar(janelaMapa, false);
    caixa.querySelector(".legenda").innerHTML = FAIXAS.map((f) => `<span><i style="background:${f.cor}"></i>${f.nome}</span>`).join("");

    // Na primeira vez que aparece, mostra a mudança: começa em 1999–2001 e passa para 2023–2025
    quandoVisivel(area, (animar) => {
      if (!animar) return;
      aplicar(janelas[0], false);
      setTimeout(() => aplicar(janelas[1], true), 1100);
    });
  }

  // ---------- Carregar e desenhar ----------
  const caminhoCSV = (n) => `dados/graficos/quadro${n}.csv`;
  let dados = null, malhas = null;
  function desenharTudo() {
    if (dados) {
      linhas("#g2", dados.q2, [
        { col: "Resto do Brasil", nome: "Resto do Brasil", curto: "Resto do BR", cor: COR.resto },
        { col: "Nordeste", nome: "Nordeste", curto: "Nordeste", cor: COR.destaque },
      ], (estreito) => {
        const q = dados.q2.map((d) => ({ ano: +d.ano, ne: +d.Nordeste, r: +d["Resto do Brasil"], j: d["anos da média"] }));
        const cruza = q.find((d) => d.ne > d.r), pico = q.reduce((a, b) => (b.ne >= a.ne ? b : a));
        if (estreito) return [
          { ano: cruza.ano, valor: cruza.ne, texto: [q[0].ano + 0.3, 11], fio: [cruza.ano, 13], linhas: [`${cruza.ano}: o Nordeste`, "passa o resto do Brasil"] },
          { ano: pico.ano, valor: pico.ne, texto: [pico.ano + 0.7, pico.ne + 5], fio: [pico.ano + 0.7, pico.ne + 3], linhas: [`pico: ${f1.format(pico.ne)}`, `(${pico.j})`] },
        ];
        return [
          { ano: cruza.ano, valor: cruza.ne, texto: [q[0].ano + 0.3, 44], fio: [cruza.ano - 0.6, 37.6], linhas: [`${cruza.ano}: o Nordeste`, "passa o resto do Brasil"] },
          { ano: pico.ano, valor: pico.ne, texto: [pico.ano - 0.6, pico.ne + 4.5], ancora: "end", linhas: [`pico: ${f1.format(pico.ne)} (${pico.j})`] },
        ];
      }, 52);
      barrasVariacao("#g3", dados.q3);
      empilhadas("#g4", dados.q4);
      linhas("#g5", dados.q5, GRUPOS, (estreito) => {
        const q = dados.q5, ult = q[q.length - 1];
        const pico = (col) => q.reduce((a, b) => (+b[col] >= +a[col] ? b : a));
        const pm = pico(GRUPOS[0].col), pl = pico(GRUPOS[2].col);
        const queda = (p, col) => sinal((+ult[col] / +p[col] - 1) * 100);
        const curto = (j) => j.replace(/(\d{4})–\d{2}(\d{2})/, "$1–$2");
        if (estreito) return [
          { ano: +pm.ano, valor: +pm[GRUPOS[0].col], texto: [+pm.ano + 0.6, +pm[GRUPOS[0].col] + 8], fio: [+pm.ano + 0.6, +pm[GRUPOS[0].col] + 5.5],
            linhas: [`pico ${curto(pm["anos da média"])}: ${f1.format(+pm[GRUPOS[0].col])}`, `depois: ${queda(pm, GRUPOS[0].col)}`] },
          { ano: +pl.ano, valor: +pl[GRUPOS[2].col], texto: [+pl.ano + 0.6, 12], fio: [+pl.ano + 0.6, 14.5], ancora: "start",
            linhas: [`pico ${curto(pl["anos da média"])}: ${f1.format(+pl[GRUPOS[2].col])}`, `depois: ${queda(pl, GRUPOS[2].col)}`] },
        ];
        return [
          { ano: +pm.ano, valor: +pm[GRUPOS[0].col], texto: [+pm.ano - 0.6, +pm[GRUPOS[0].col] + 7], ancora: "end",
            linhas: [`pico ${pm["anos da média"]}: ${f1.format(+pm[GRUPOS[0].col])}`, `daí até ${ult["anos da média"]}: ${queda(pm, GRUPOS[0].col)}`] },
          { ano: +pl.ano, valor: +pl[GRUPOS[2].col], texto: [+pl.ano + 0.4, 15], ancora: "start",
            linhas: [`pico ${pl["anos da média"]}: ${f1.format(+pl[GRUPOS[2].col])}`, `daí até ${ult["anos da média"]}: ${queda(pl, GRUPOS[2].col)}`] },
        ];
      }, 70);
    }
    if (dados && malhas) mapa("#g6", dados.q6, malhas.mun, malhas.uf);
  }

  Promise.all([2, 3, 4, 5, 6].map((n) => d3.csv(caminhoCSV(n), { cache: "no-cache" }))).then(([q2, q3, q4, q5, q6]) => {
    dados = { q2, q3, q4, q5, q6 };
    desenharTudo();
    return Promise.all(["municipio", "uf"].map((n) => d3.json(`dados/brutos/malha_nordeste_${n}.json`, { cache: "no-cache" })));
  }).then(([mun, uf]) => { malhas = { mun, uf }; desenharTudo(); })
    .catch((e) => {
      console.error(e);
      document.querySelectorAll(".area").forEach((a) => { if (!a.querySelector("svg")) a.innerHTML = '<p class="erro">Não foi possível carregar o gráfico. Os dados estão no menu "Ver os dados em tabela".</p>'; });
    });

  let largura = innerWidth, espera;
  addEventListener("resize", () => {
    if (Math.abs(innerWidth - largura) < 40) return;
    largura = innerWidth; clearTimeout(espera); espera = setTimeout(desenharTudo, 200);
  });
})();

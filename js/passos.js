// Final da home: os passos aparecem conforme a rolagem.
// Desktop: a seção fica parada na tela e a escada se desenha enquanto o usuário rola.
// Celular/tablet (ou tela baixa): cada passo entra quando chega na altura dos olhos.
(function () {
  const trilho = document.querySelector(".passos-trilho");
  if (!trilho) return;
  const secao = trilho.querySelector(".passos");
  const itens = [...trilho.querySelectorAll(".passos-passo, .passos-chegada")];
  if (!secao || !itens.length) return;

  const reduzido = matchMedia("(prefers-reduced-motion: reduce)");
  if (reduzido.matches) return; // sem movimento: tudo já aparece

  trilho.classList.add("passos-viva");
  // quando cada passo começa e quanto da rolagem ele leva (fração de 0 a 1)
  const ETAPAS = [
    [0.06, 0.2],
    [0.27, 0.2],
    [0.48, 0.2],
    [0.69, 0.27],
  ];
  const clamp = (v) => Math.min(1, Math.max(0, v));
  let fixa = false;
  let ocupado = false;

  function medir() {
    const vh = innerHeight;
    const altura = secao.offsetHeight;
    const cabe = innerWidth >= 1000 && altura + 120 <= vh;
    fixa = cabe;
    trilho.classList.toggle("passos-fixa", cabe);
    if (cabe) {
      const topo = Math.max(90, Math.round((vh - altura) / 2));
      trilho.style.setProperty("--topo", topo + "px");
      trilho.style.height = altura + Math.round(vh * 1.7) + "px";
    } else {
      trilho.style.height = "";
      trilho.style.removeProperty("--topo");
    }
    atualizar();
  }

  function atualizar() {
    ocupado = false;
    if (fixa) {
      const r = trilho.getBoundingClientRect();
      const topo = parseFloat(trilho.style.getPropertyValue("--topo")) || 90;
      const total = trilho.offsetHeight - secao.offsetHeight;
      const p = clamp((topo - r.top) / total);
      itens.forEach((el, i) => {
        const [ini, dur] = ETAPAS[i] || [0, 1];
        el.style.setProperty("--e", clamp((p - ini) / dur).toFixed(3));
      });
    } else {
      const vh = innerHeight;
      itens.forEach((el) => {
        const t = el.getBoundingClientRect().top;
        el.style.setProperty(
          "--e",
          clamp((vh * 0.94 - t) / (vh * 0.26)).toFixed(3),
        );
      });
    }
  }

  function pedir() {
    if (!ocupado) {
      ocupado = true;
      requestAnimationFrame(atualizar);
    }
  }

  addEventListener("scroll", pedir, { passive: true });
  addEventListener("resize", medir);
  addEventListener("load", medir);
  medir();
})();

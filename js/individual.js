aoCarregar(() => {
  // identificar o html pelo id
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get("id");
  const produto = produtos.find((p) => String(p.id) === id);
  window.produtoAtual = produto;
  // produto não encontrado: mostra aviso e para por aqui
  if (!produto) {
    console.error("Produto não encontrado");
    const container = document.querySelector("#produto-container");
    if (container) {
      container.innerHTML = `
            <section class="produto-nao-encontrado">
                <h1>Produto não encontrado</h1>
                <p>O produto que você procura não existe ou foi removido.</p>
                <a href="./catalogo.html" class="btn primary">Ver Catálogo</a>
            </section>
        `;
    }
    document.title = "Produto não encontrado | Smart Shield";
    return;
  }
  criarBreadcrumb();
  const nomesCategorias = {
    peliculas: "Películas",
    maquinas: "Máquinas",
    acessorios: "Acessórios",
    limpeza: "Limpeza",
  };
  const nomeCategoria = nomesCategorias[produto.categoria];

  // aquela parte de clicar na disponibilidade/soliciar orçamento
  document.title = `${produto.nome} | Smart Shield`;
  const mensagem = encodeURIComponent(
    `Olá! Vim pelo site da Smart Shield e gostaria de mais informações sobre ${produto.nome}.`,
  );
  const whatsappLink = `https://wa.me/554499485216?text=${mensagem}`;
  const linkCategoria = nomeCategoria
    ? `catalogo.html?categoria=${encodeURIComponent(produto.categoria)}`
    : "catalogo.html";
  const textoCategoria = nomeCategoria
    ? `Ver mais ${nomeCategoria.toLowerCase()}`
    : "Ver o catálogo";

  const whatsAnchor = `<a href='${whatsappLink}' class="whatsapp-float" target="_blank">
    <svg viewBox="0 0 32 32" width="22" height="22" fill="currentColor">
        <path d="M16 .4C7.4.4.4 7.3.4 15.9c0 2.8.7 5.5 2.1 7.9L0 32l8.4-2.2c2.3 1.3 4.9 2 7.6 2 8.6 0 15.6-6.9 15.6-15.5S24.6.4 16 .4zm8.9 22.2c-.4 1-2.2 2-3.1 2.1-.8.1-1.8.2-5.9-1.4-5.2-2.1-8.5-7.2-8.8-7.5-.3-.4-2.1-2.8-2.1-5.3s1.3-3.8 1.8-4.4c.5-.5 1-.7 1.3-.7h1c.3 0 .8-.1 1.2.8.4.9 1.4 3.3 1.5 3.6.1.3.2.7 0 1.1-.2.4-.3.7-.6 1-.3.3-.6.7-.8.9-.3.3-.5.7-.2 1.2.3.5 1.3 2.1 2.9 3.4 2 1.8 3.6 2.4 4.2 2.7.5.2.9.2 1.2-.2.4-.4 1.5-1.8 1.9-2.4.4-.6.8-.5 1.3-.3.5.2 3.3 1.5 3.9 1.8.5.3.9.4 1 .6.1.2.1 1.2-.3 2.2z"/>
    </svg>
    <p>Fale Conosco</p>
</a>
`;
  const stats = Array.isArray(produto.stats) ? produto.stats : [];
  const features = Array.isArray(produto.features) ? produto.features : [];
  const eyebrow = [produto.badge, nomeCategoria].filter(Boolean).map(esc).join(" · ");

  const container = document.querySelector("#produto-container");
  container.innerHTML = `
<section class="hero">
    <div class="hero-image">
        <img src="${esc(produto.imagem)}" alt="${esc(produto.nome)}">
    </div>
    <div class="hero-content">
        <p class="eyebrow">${eyebrow}</p>
        <h1>${esc(produto.nome)}</h1>
        <p class="subtitle">${esc(produto.subtitulo)}</p>
        <div class="hero-botoes">
            <a class="btn-hero" href="${whatsappLink}" target="_blank" rel="noopener">Pedir orçamento</a>
            <a class="link-sec" href="${linkCategoria}">${esc(textoCategoria)}</a>
        </div>
        <p class="hero-info">Sem pedido mínimo. PIX ou cartão em até 6x sem juros.</p>
    </div>
</section>
<section class="features">
    <h2>Diferenciais</h2>
    <ul class="lista">
        ${features
          .map(
            (feature) => `
            <li>
                <h3>${esc(feature.titulo)}</h3>
                <p>${esc(feature.texto)}</p>
            </li>`,
          )
          .join("")}
    </ul>
</section>
${
  stats.length
    ? `<section class="comparison">
    <h2>Desempenho</h2>
    <ul class="lista desempenho">
        ${stats
          .map(
            (stat) => `
            <li>
                <span class="d-nome">${esc(stat.nome)}</span>
                <span class="d-valor">${Number(stat.valor) || 0}%</span>
                <span class="bar"><span class="fill" style="width:${Math.min(100, Number(stat.valor) || 0)}%"></span></span>
            </li>`,
          )
          .join("")}
    </ul>
</section>`
    : ""
}
<section class="cta">
    <div class="cta-miolo">
        <h2>${esc(produto.cta.titulo)}</h2>
        <div class="hero-botoes">
            <a class="btn-cta" href="${whatsappLink}" target="_blank" rel="noopener">${esc(produto.cta.botao)}</a>
            <a class="link-cta" href="parceiros.html#cadastro">Quero ser parceiro</a>
        </div>
    </div>
</section>
<section class="related-products">
    <h2>Você também pode gostar de</h2>
    <div class="related-grid"></div>
</section>
${whatsAnchor}
`;

  // identificar os produtos relacionados (ordem fixa: os que vêm depois deste no catálogo)
  const categoriasRelacionadas = produto.relacionadosCategorias || [
    produto.categoria,
  ];
  const posicao = produtos.findIndex((p) => p.id === produto.id);
  const relacionados = produtos
    .map((p, i) => ({ p, ordem: (i - posicao + produtos.length) % produtos.length }))
    .filter(
      ({ p }) =>
        categoriasRelacionadas.includes(p.categoria) && p.id !== produto.id,
    )
    .sort((a, b) => a.ordem - b.ordem)
    .slice(0, 3)
    .map(({ p }) => p);
  const relatedGrid = document.querySelector(".related-grid");
  relacionados.forEach((produto) => {
    relatedGrid.innerHTML += criarCardProduto(produto);
  });
});

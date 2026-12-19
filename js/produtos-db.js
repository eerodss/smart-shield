// ===================================================
// Catálogo vindo do banco (Supabase), com a lista fixa
// de js/produtos.js como reserva se o banco não responder.
// ===================================================
const SUPABASE_URL_CATALOGO = "https://jfpqiwdhbumltbmuvbyn.supabase.co";
const SUPABASE_CHAVE_CATALOGO = "sb_publishable_lHvKk9Mypn0qfP8A5JVk8Q_w-EXmPaX";

// Escapa texto antes de colocá-lo numa página (os textos agora vêm do banco)
function esc(valor) {
  return String(valor ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
}

function mapearProduto(r) {
  return {
    id: r.id,
    nome: r.nome,
    descricao: r.descricao,
    subtitulo: r.subtitulo || "",
    categoria: r.categoria,
    badge: r.badge || "",
    badgeClass: r.badge_class,
    pagina: "./individual.html?id=" + encodeURIComponent(r.id),
    imagem: r.imagem,
    classe: r.classe || "",
    destaque: !!r.destaque,
    cta: { titulo: r.cta_titulo || "", botao: r.cta_botao },
    features: Array.isArray(r.features) ? r.features : [],
    stats: Array.isArray(r.stats) ? r.stats : [],
    relacionadosCategorias: r.relacionados || undefined,
  };
}

window.produtosPronto = (async () => {
  const controle = new AbortController();
  const limite = setTimeout(() => controle.abort(), 4000);
  try {
    const resposta = await fetch(
      SUPABASE_URL_CATALOGO +
        "/rest/v1/site_produtos?select=*&order=ordem.asc,criado_em.asc",
      { headers: { apikey: SUPABASE_CHAVE_CATALOGO }, signal: controle.signal },
    );
    if (!resposta.ok) throw new Error("catálogo indisponível");
    const linhas = await resposta.json();
    if (!Array.isArray(linhas)) throw new Error("resposta inesperada");
    produtos.splice(0, produtos.length, ...linhas.map(mapearProduto));
  } catch (erro) {
    console.warn("Usando a lista fixa de produtos:", erro.message);
  } finally {
    clearTimeout(limite);
  }
})();

// roda a função quando a página E o catálogo estiverem prontos
window.aoCarregar = (funcao) =>
  Promise.all([
    new Promise((ok) =>
      document.readyState === "loading"
        ? document.addEventListener("DOMContentLoaded", ok, { once: true })
        : ok(),
    ),
    window.produtosPronto,
  ]).then(funcao);

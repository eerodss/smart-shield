// ===================================================
// Guarda o cadastro de parceiro no banco (Supabase).
// O envio por WhatsApp (js/parceiros.js) continua igual.
// ===================================================
const SUPABASE_URL = "https://jfpqiwdhbumltbmuvbyn.supabase.co";
const SUPABASE_CHAVE = "sb_publishable_lHvKk9Mypn0qfP8A5JVk8Q_w-EXmPaX";

// Roda na fase de captura, ANTES de js/parceiros.js limpar o formulário.
document.addEventListener(
  "submit",
  (evento) => {
    const form = evento.target;
    if (!form || form.id !== "formParceiro") return;

    const dados = new FormData(form);
    const texto = (nome, max) => String(dados.get(nome) || "").trim().slice(0, max);
    const interesses = dados.getAll("interesse");
    const nome = texto("nome", 120);
    const contato = texto("contato", 120);
    const estado = texto("estado", 40);
    const cidade = texto("cidade", 80);

    // mesmas regras do formulário: sem isso nada é enviado
    if (!nome || !contato || !estado || !cidade || interesses.length === 0) return;

    const insumos = dados.getAll("insumo-tipo").map((i) => String(i).slice(0, 60)).slice(0, 6);
    const registro = {
      nome,
      contato,
      estado,
      cidade,
      interesses,
      aluguel_qtd: interesses.includes("aluguel") ? texto("aluguel-qtd", 40) : null,
      aluguel_prazo: interesses.includes("aluguel") ? texto("aluguel-prazo", 40) : null,
      venda_qtd: interesses.includes("venda") ? texto("venda-qtd", 40) : null,
      venda_pagamento: interesses.includes("venda") ? texto("venda-pagamento", 40) : null,
      insumo_tipo: interesses.includes("insumos") && insumos.length ? insumos : null,
    };

    fetch(SUPABASE_URL + "/rest/v1/site_parceiros", {
      method: "POST",
      headers: {
        apikey: SUPABASE_CHAVE,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(registro),
      keepalive: true,
    })
      .then((r) => {
        if (!r.ok) console.warn("Cadastro não foi guardado no banco:", r.status);
      })
      .catch((e) => console.warn("Cadastro não foi guardado no banco:", e.message));
  },
  true,
);

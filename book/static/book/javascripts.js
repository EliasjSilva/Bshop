// ==========================================
// 1. MENU MOBILE (Todas as páginas)
// ==========================================
const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("overlay");
const btnMenu = document.getElementById("btn-menu");
const btnFecharMenu = document.getElementById("btn-fechar-menu");

if (btnMenu && sidebar && overlay) {
    btnMenu.addEventListener("click", () => {
        sidebar.classList.add("aberto");
        overlay.classList.add("ativo");
    });
}

function fecharMenu() {
    if (sidebar) sidebar.classList.remove("aberto");
    if (overlay) overlay.classList.remove("ativo");
}

if (btnFecharMenu) btnFecharMenu.addEventListener("click", fecharMenu);
if (overlay) overlay.addEventListener("click", fecharMenu);
// ==========================================
// AUXILIARES GLOBAIS: DATA LOCAL E MODAIS
// ==========================================
function obterDataLocalISO(dataObj = new Date()) {
    const ano = dataObj.getFullYear();
    const mes = String(dataObj.getMonth() + 1).padStart(2, "0");
    const dia = String(dataObj.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
}

function mostrarModalAviso(mensagem, titulo = "Aviso", tipo = "aviso") {
    const modalAviso = document.getElementById("modal-aviso-sistema");
    const caixaAviso = document.getElementById("modal-aviso-caixa");
    const elTitulo = document.getElementById("aviso-sistema-titulo");
    const elMensagem = document.getElementById("aviso-sistema-mensagem");
    const btnFechar = document.getElementById("btn-fechar-aviso-sistema");

    if (!modalAviso || !elTitulo || !elMensagem || !btnFechar) {
        alert(mensagem);
        return Promise.resolve();
    }

    elTitulo.textContent = titulo;
    elMensagem.textContent = mensagem;
    caixaAviso.classList.toggle("tipo-erro", tipo === "erro");
    modalAviso.classList.add("ativo");

    return new Promise((resolve) => {
        const fechar = () => {
            modalAviso.classList.remove("ativo");
            btnFechar.removeEventListener("click", fechar);
            modalAviso.removeEventListener("click", fecharFora);
            resolve();
        };

        const fecharFora = (e) => {
            if (e.target === modalAviso) fechar();
        };

        btnFechar.addEventListener("click", fechar);
        modalAviso.addEventListener("click", fecharFora);
        btnFechar.focus();
    });
}
function mostrarModalConfirmacao(mensagem, titulo = "Confirmar Exclusão") {
    let modalConf = document.getElementById("modal-confirmacao-dinamico");
    if (!modalConf) {
        modalConf = document.createElement("div");
        modalConf.id = "modal-confirmacao-dinamico";
        modalConf.className = "modal-fundo";
        modalConf.style.zIndex = "1600";
        modalConf.innerHTML = `
            <div class="modal-caixa modal-exclusao">
                <div class="modal-exclusao-corpo">
                    <div class="icone-alerta-exclusao">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                            <line x1="12" y1="9" x2="12" y2="13"></line>
                            <line x1="12" y1="17" x2="12.01" y2="17"></line>
                        </svg>
                    </div>
                    <h3 id="conf-dinamico-titulo"></h3>
                    <p id="conf-dinamico-mensagem"></p>
                    <div class="exclusao-acoes">
                        <button type="button" class="btn-cancelar" id="btn-conf-dinamico-nao">Cancelar</button>
                        <button type="button" class="btn-confirmar-excluir" id="btn-conf-dinamico-sim">Sim, excluir definitivamente</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modalConf);
    }

    document.getElementById("conf-dinamico-titulo").textContent = titulo;
    document.getElementById("conf-dinamico-mensagem").textContent = mensagem;
    modalConf.classList.add("ativo");

    return new Promise((resolve) => {
        const btnSim = document.getElementById("btn-conf-dinamico-sim");
        const btnNao = document.getElementById("btn-conf-dinamico-nao");

        const finalizar = (resultado) => {
            modalConf.classList.remove("ativo");
            btnSim.removeEventListener("click", onSim);
            btnNao.removeEventListener("click", onNao);
            modalConf.removeEventListener("click", onFora);
            resolve(resultado);
        };

        const onSim = () => finalizar(true);
        const onNao = () => finalizar(false);
        const onFora = (e) => { if (e.target === modalConf) finalizar(false); };

        btnSim.addEventListener("click", onSim);
        btnNao.addEventListener("click", onNao);
        modalConf.addEventListener("click", onFora);
    });
}
// ==========================================
// 2. DATA E SAUDAÇÃO (Apenas na home.html)
// ==========================================
const elSaudacao = document.getElementById("saudacao");
const elDataAtual = document.getElementById("data-atual");

if (elSaudacao && elDataAtual) {
    const agora = new Date();
    const hora = agora.getHours();

    let saudacaoTexto = "Boa noite";
    if (hora >= 5 && hora < 12) saudacaoTexto = "Bom dia";
    else if (hora >= 12 && hora < 18) saudacaoTexto = "Boa tarde";

    const opcoesData = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    elSaudacao.textContent = saudacaoTexto;
    elDataAtual.textContent = agora.toLocaleDateString('pt-BR', opcoesData);
}

// ==========================================
// 3. NOTIFICAÇÕES (Todas as páginas - Ocultar ao ler)
// ==========================================
const btnNotificacao = document.getElementById("btn-notificacao");
const dropdownNotif = document.getElementById("dropdown-notificacoes");
const btnLimparNotif = document.getElementById("btn-limpar-notif");
const badgeNotif = document.getElementById("badge-notificacao");
const listaNotifEl = document.getElementById("lista-notificacoes");

if (listaNotifEl) {
    const alertasNaoLidos = Array.from(listaNotifEl.querySelectorAll("li.nao-lida"));
    const assinaturaAlertas = alertasNaoLidos
        .map((li) => li.textContent.replace(/\s+/g, " ").trim())
        .join("|");
    const assinaturaLida = localStorage.getItem("notifAlertasLidos") || "";

    function ocultarAlertasLidos() {
        alertasNaoLidos.forEach((li) => li.remove());
        if (badgeNotif) badgeNotif.style.display = "none";
        if (btnLimparNotif) btnLimparNotif.style.display = "none";

        if (listaNotifEl.children.length === 0) {
            listaNotifEl.innerHTML = `
                <li>
                    <strong>Tudo em ordem!</strong>
                    <p>Nenhuma notificação pendente no momento.</p>
                    <span>Agora</span>
                </li>
            `;
        }
    }

    if (assinaturaAlertas && assinaturaLida === assinaturaAlertas) {
        ocultarAlertasLidos();
    }

    if (btnLimparNotif) {
        btnLimparNotif.addEventListener("click", () => {
            if (assinaturaAlertas) {
                localStorage.setItem("notifAlertasLidos", assinaturaAlertas);
            }
            ocultarAlertasLidos();
        });
    }
}

if (btnNotificacao && dropdownNotif) {
    btnNotificacao.addEventListener("click", (e) => {
        e.stopPropagation();
        dropdownNotif.classList.toggle("ativo");
    });

    dropdownNotif.addEventListener("click", (e) => e.stopPropagation());
    document.addEventListener("click", () => dropdownNotif.classList.remove("ativo"));
}
// ==========================================
// AUXILIARES: TEXTO SEM ACENTO E BUSCA POR VALOR APROXIMADO
// ==========================================
function normalizarTexto(texto) {
    return (texto || "")
        .toString()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

function extrairValorNumericoBusca(termo) {
    const limpo = termo.replace(/r\$/gi, "").trim();
    if (!/^\d+([.,]\d{1,2})?$/.test(limpo)) return null;
    const numero = parseFloat(limpo.replace(",", "."));
    return isNaN(numero) ? null : numero;
}

function extrairValoresDoTexto(texto) {
    const matches = texto.match(/R\$\s*[\d.,]+/gi);
    if (!matches) return [];
    return matches.map((m) => {
        const num = parseFloat(m.replace(/R\$/gi, "").replace(/\./g, "").replace(",", ".").trim());
        return isNaN(num) ? null : num;
    }).filter((n) => n !== null);
}

function correspondeBusca(textoOriginal, termoOriginal, valorExplicito = null) {
    const termoNorm = normalizarTexto(termoOriginal);
    if (!termoNorm) return true;

    const textoNorm = normalizarTexto(textoOriginal);
    if (textoNorm.includes(termoNorm)) return true;

    const alvo = extrairValorNumericoBusca(termoOriginal);
    if (alvo !== null) {
        const margem = Math.max(15, alvo * 0.25);
        const min = alvo - margem;
        const max = alvo + margem;

        if (valorExplicito !== null && !isNaN(valorExplicito)) {
            return valorExplicito >= min && valorExplicito <= max;
        }

        const valoresLinha = extrairValoresDoTexto(textoOriginal);
        return valoresLinha.some((v) => v >= min && v <= max);
    }

    return false;
}
// ==========================================
// AUXILIARES: PAGINAÇÃO RESPONSIVA E ESTADO VAZIO (SVG)
// ==========================================
function renderizarControlesPaginacao(container, totalItens, itensPorPagina, paginaAtual, aoMudarPagina) {
    if (!container) return;
    const totalPaginas = Math.ceil(totalItens / itensPorPagina);

    if (totalItens === 0 || totalPaginas <= 1) {
        container.innerHTML = "";
        container.style.display = "none";
        return;
    }

    container.style.display = "flex";
    const inicio = (paginaAtual - 1) * itensPorPagina + 1;
    const fim = Math.min(paginaAtual * itensPorPagina, totalItens);

    let maxBotoes = 10;
    if (window.matchMedia("(max-width: 600px)").matches) {
        maxBotoes = 3;
    } else if (window.matchMedia("(max-width: 950px)").matches) {
        maxBotoes = 5;
    }

    let pagInicio = Math.max(1, paginaAtual - Math.floor(maxBotoes / 2));
    let pagFim = pagInicio + maxBotoes - 1;

    if (pagFim > totalPaginas) {
        pagFim = totalPaginas;
        pagInicio = Math.max(1, pagFim - maxBotoes + 1);
    }

    let htmlBotoes = `<button type="button" class="btn-pagina btn-nav-pag" data-pag="${paginaAtual - 1}" ${paginaAtual === 1 ? "disabled" : ""} aria-label="Página anterior">&lsaquo; <span class="texto-nav-pag">Anterior</span></button>`;

    for (let i = pagInicio; i <= pagFim; i++) {
        htmlBotoes += `<button type="button" class="btn-pagina ${i === paginaAtual ? "ativo" : ""}" data-pag="${i}">${i}</button>`;
    }

    htmlBotoes += `<button type="button" class="btn-pagina btn-nav-pag" data-pag="${paginaAtual + 1}" ${paginaAtual === totalPaginas ? "disabled" : ""} aria-label="Próxima página"><span class="texto-nav-pag">Próxima</span> &rsaquo;</button>`;

    container.innerHTML = `
        <span class="paginacao-info">Mostrando ${inicio}–${fim} de ${totalItens}</span>
        <div class="paginacao-botoes">${htmlBotoes}</div>
    `;

    container.querySelectorAll(".btn-pagina:not(:disabled)").forEach((btn) => {
        btn.addEventListener("click", () => {
            const novaPagina = parseInt(btn.getAttribute("data-pag"), 10);
            aoMudarPagina(novaPagina);
        });
    });
}
function criarCaixaNaoEncontrado(aoLimpar) {
    const svgNs = ["http://", "www.w3.org", "/2000/svg"].join("");
    const box = document.createElement("div");
    box.className = "estado-vazio";
    box.innerHTML = `
        <svg viewBox="0 0 220 150" fill="none" xmlns="${svgNs}" aria-hidden="true">
            <circle cx="110" cy="75" r="58" fill="#163C2B" fill-opacity="0.06"/>
            <path d="M52 46C68 40 90 40 106 48V106C90 98 68 98 52 104V46Z" fill="#ffffff" stroke="#163C2B" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M160 46C144 40 122 40 106 48V106C122 98 144 98 160 104V46Z" fill="#ffffff" stroke="#163C2B" stroke-width="2.5" stroke-linejoin="round"/>
            <line x1="66" y1="62" x2="94" y2="64" stroke="#d4af37" stroke-width="2" stroke-linecap="round"/>
            <line x1="66" y1="74" x2="88" y2="76" stroke="#163C2B" stroke-opacity="0.3" stroke-width="2" stroke-linecap="round"/>
            <circle cx="136" cy="84" r="24" fill="#eef2f0" stroke="#163C2B" stroke-width="3"/>
            <line x1="153" y1="101" x2="172" y2="120" stroke="#163C2B" stroke-width="4" stroke-linecap="round"/>
            <line x1="129" y1="77" x2="143" y2="91" stroke="#d93025" stroke-width="2.5" stroke-linecap="round"/>
            <line x1="143" y1="77" x2="129" y2="91" stroke="#d93025" stroke-width="2.5" stroke-linecap="round"/>
        </svg>
        <h3>Nenhum artigo encontrado</h3>
        <p>Não encontramos nenhum item para a busca ou filtro selecionado.</p>
        <button type="button" class="btn-limpar-busca">Limpar filtros</button>
    `;

    box.querySelector(".btn-limpar-busca").addEventListener("click", aoLimpar);
    return box;
}
// ==========================================
// 4. UPLOAD DE FOTO E MODAL CADASTRO (Home e Acervo)
// ==========================================
const modalAdicionar = document.getElementById("modal-adicionar");
const btnAbrirModal = document.getElementById("btn-abrir-modal");
const btnFecharModal = document.getElementById("btn-fechar-modal");
const btnCancelarModal = document.getElementById("btn-cancelar-modal");
const formAdicionarItem = document.getElementById("form-adicionar-item");

const inputArquivo = document.getElementById("item-imagem-arquivo");
const boxPreview = document.getElementById("box-preview-imagem");
const imgPreview = document.getElementById("preview-imagem");
const btnRemoverFoto = document.getElementById("btn-remover-foto");
let imagemCarregadaBase64 = "";

function definirFlagRemoverImagem(valor) {
    const formAc = document.getElementById("form-adicionar-acervo");
    if (!formAc) return;
    let inputRemover = formAc.querySelector('input[name="remover_imagem"]');
    if (!inputRemover) {
        inputRemover = document.createElement("input");
        inputRemover.type = "hidden";
        inputRemover.name = "remover_imagem";
        formAc.appendChild(inputRemover);
    }
    inputRemover.value = valor ? "true" : "false";
}

function limparFotoUpload(marcarRemocao = false) {
    imagemCarregadaBase64 = "";
    if (inputArquivo) inputArquivo.value = "";
    if (imgPreview) imgPreview.src = "";
    if (boxPreview) boxPreview.style.display = "none";
    definirFlagRemoverImagem(marcarRemocao);
}

if (inputArquivo) {
    inputArquivo.addEventListener("change", (e) => {
        const arquivo = e.target.files[0];
        if (!arquivo) return;
        definirFlagRemoverImagem(false);
        const leitor = new FileReader();
        leitor.onload = (evento) => {
            imagemCarregadaBase64 = evento.target.result;
            if (imgPreview) imgPreview.src = imagemCarregadaBase64;
            if (boxPreview) boxPreview.style.display = "flex";
        };
        leitor.readAsDataURL(arquivo);
    });
}

if (btnRemoverFoto) {
    btnRemoverFoto.addEventListener("click", () => limparFotoUpload(true));
}

function fecharModalCadastro() {
    if (!modalAdicionar) return;
    modalAdicionar.classList.remove("ativo");
    if (formAdicionarItem) formAdicionarItem.reset();
    const formAc = document.getElementById("form-adicionar-acervo");
    if (formAc) {
        formAc.reset();
        formAc.action = "/acervo/";
    }
    limparFotoUpload();
    const editando = document.querySelector('.card-produto[data-editando="true"]');
    if (editando) editando.removeAttribute("data-editando");
}

if (btnAbrirModal && modalAdicionar) {
    btnAbrirModal.addEventListener("click", () => {
        const grupoEstoque = document.getElementById("grupo-estoque-modal");
        if (grupoEstoque) grupoEstoque.style.display = "";
        
        const inputEstoque = document.getElementById("item-estoque");
        if (inputEstoque) inputEstoque.value = "1";
        
        modalAdicionar.classList.add("ativo");
    });
}
if (btnFecharModal) btnFecharModal.addEventListener("click", fecharModalCadastro);
if (btnCancelarModal) btnCancelarModal.addEventListener("click", fecharModalCadastro);
if (modalAdicionar) {
    modalAdicionar.addEventListener("click", (e) => {
        if (e.target === modalAdicionar) fecharModalCadastro();
    });
}

// ==========================================
// 4.1 TABELA E BUSCA DA HOME (Exclusivo #tabela-home)
// ==========================================
const tabelaHome = document.getElementById("tabela-home");
const tbodyHome = tabelaHome ? tabelaHome.querySelector("tbody") : null;
const formPesquisaHome = document.getElementById("form-busca-home");
const inputPesquisaHome = document.getElementById("input-busca-home");
const ITENS_POR_PAGINA_HOME = 10;
let paginaAtualHome = 1;
let paginacaoHomeContainer = null;
let vazioHomeBox = null;

if (tabelaHome && tbodyHome) {
    vazioHomeBox = criarCaixaNaoEncontrado(() => {
        if (inputPesquisaHome) inputPesquisaHome.value = "";
        atualizarTabelaHome(true);
    });
    tabelaHome.parentElement.insertAdjacentElement("afterend", vazioHomeBox);

    paginacaoHomeContainer = document.createElement("div");
    paginacaoHomeContainer.className = "paginacao-container";
    vazioHomeBox.insertAdjacentElement("afterend", paginacaoHomeContainer);
}

function atualizarTabelaHome(resetarPagina = false) {
    if (!tbodyHome) return;
    if (resetarPagina) paginaAtualHome = 1;

    const termo = inputPesquisaHome ? inputPesquisaHome.value : "";
    const todasLinhas = Array.from(tbodyHome.querySelectorAll("tr"));

    const linhasFiltradas = todasLinhas.filter((linha) => {
        return correspondeBusca(linha.textContent, termo);
    });

    const totalPaginas = Math.max(1, Math.ceil(linhasFiltradas.length / ITENS_POR_PAGINA_HOME));
    if (paginaAtualHome > totalPaginas) paginaAtualHome = totalPaginas;

    const inicio = (paginaAtualHome - 1) * ITENS_POR_PAGINA_HOME;
    const fim = inicio + ITENS_POR_PAGINA_HOME;

    todasLinhas.forEach((linha) => (linha.style.display = "none"));
    linhasFiltradas.slice(inicio, fim).forEach((linha) => (linha.style.display = ""));

    if (vazioHomeBox) {
        vazioHomeBox.classList.toggle("ativo", linhasFiltradas.length === 0);
    }

    renderizarControlesPaginacao(
        paginacaoHomeContainer,
        linhasFiltradas.length,
        ITENS_POR_PAGINA_HOME,
        paginaAtualHome,
        (novaPag) => {
            paginaAtualHome = novaPag;
            atualizarTabelaHome(false);
        }
    );
}

if (tbodyHome) {
    atualizarTabelaHome(true);

    if (formPesquisaHome && inputPesquisaHome) {
        inputPesquisaHome.addEventListener("input", () => atualizarTabelaHome(true));
        formPesquisaHome.addEventListener("submit", (e) => {
            e.preventDefault();
            atualizarTabelaHome(true);
        });
    }
}
// ==========================================
// 5. PÁGINA ACERVO (acervo.html)
// ==========================================
const gridAcervo = document.getElementById("grid-acervo");
const modalDetalhes = document.getElementById("modal-detalhes");

if (gridAcervo) {
    const botoesFiltro = document.querySelectorAll("[data-filtro]");
    const botoesStatusAcervo = document.querySelectorAll("[data-status-acervo]");
    const inputBuscaAcervo = document.getElementById("input-busca-acervo");
    const formBuscaAcervo = document.getElementById("form-busca-acervo");
    const ITENS_POR_PAGINA_ACERVO = 8;
    let paginaAtualAcervo = 1;
    let categoriaAtual = "Todos";
    let statusAcervoAtual = "Todos";
    let cardSelecionado = null;

    const vazioAcervoBox = criarCaixaNaoEncontrado(() => {
        if (inputBuscaAcervo) inputBuscaAcervo.value = "";
        categoriaAtual = "Todos";
        statusAcervoAtual = "Todos";
        botoesFiltro.forEach((b) => b.classList.toggle("ativo", b.getAttribute("data-filtro") === "Todos"));
        botoesStatusAcervo.forEach((b) => b.classList.toggle("ativo", b.getAttribute("data-status-acervo") === "Todos"));
        filtrarCards(true);
    });
    gridAcervo.insertAdjacentElement("afterend", vazioAcervoBox);

    const paginacaoAcervoContainer = document.createElement("div");
    paginacaoAcervoContainer.className = "paginacao-container";
    vazioAcervoBox.insertAdjacentElement("afterend", paginacaoAcervoContainer);

    const svgNs = ["http://", "www.w3.org", "/2000/svg"].join("");

    function gerarSvgDataUri(conteudoInterno) {
        const svgCompleto = `<svg xmlns="${svgNs}" viewBox="0 0 400 260" width="400" height="260">${conteudoInterno}</svg>`;
        return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgCompleto);
    }

    const imagensPadrao = {
        "Livro": gerarSvgDataUri(`
            <rect width="400" height="260" fill="#eef2f0"/>
            <circle cx="200" cy="130" r="85" fill="#163C2B" opacity="0.08"/>
            <rect x="135" y="55" width="130" height="150" rx="8" fill="#163C2B"/>
            <rect x="135" y="55" width="18" height="150" rx="4" fill="#0f291d"/>
            <rect x="155" y="62" width="103" height="136" rx="4" fill="#fdfdfb"/>
            <rect x="150" y="58" width="106" height="144" rx="5" fill="#1e4d38"/>
            <rect x="165" y="76" width="76" height="48" rx="3" fill="none" stroke="#d4af37" stroke-width="2"/>
            <line x1="178" y1="94" x2="228" y2="94" stroke="#d4af37" stroke-width="2.5" stroke-linecap="round"/>
            <line x1="186" y1="106" x2="220" y2="106" stroke="#d4af37" stroke-width="2" stroke-linecap="round"/>
            <polygon points="225,202 225,222 233,215 241,222 241,202" fill="#d4af37"/>
        `),
        "Artigo Religioso": gerarSvgDataUri(`
            <rect width="400" height="260" fill="#eef2f0"/>
            <circle cx="200" cy="130" r="85" fill="#163C2B" opacity="0.08"/>
            <path d="M200 84 C182 64 156 76 174 92 L200 92 Z" fill="none" stroke="#d4af37" stroke-width="3.5" stroke-linejoin="round"/>
            <path d="M200 84 C218 64 244 76 226 92 L200 92 Z" fill="none" stroke="#d4af37" stroke-width="3.5" stroke-linejoin="round"/>
            <rect x="136" y="92" width="128" height="24" rx="5" fill="#163C2B"/>
            <rect x="144" y="116" width="112" height="86" rx="6" fill="#ffffff" stroke="#163C2B" stroke-width="3"/>
            <rect x="192" y="92" width="16" height="110" fill="#d4af37"/>
            <circle cx="200" cy="158" r="14" fill="#163C2B" stroke="#d4af37" stroke-width="2.5"/>
            <path d="M200 150 L202 156 L208 158 L202 160 L200 166 L198 160 L192 158 L198 156 Z" fill="#d4af37"/>
        `),
        "Afins": gerarSvgDataUri(`
            <rect width="400" height="260" fill="#eef2f0"/>
            <circle cx="200" cy="130" r="85" fill="#163C2B" opacity="0.08"/>
            <g transform="rotate(-26 200 84)">
                <circle cx="200" cy="116" r="19" fill="#ffffff" stroke="#163C2B" stroke-width="3.5"/>
                <circle cx="200" cy="116" r="6" fill="#eef2f0" stroke="#163C2B" stroke-width="2.5"/>
                <rect x="195" y="135" width="10" height="62" rx="3" fill="#163C2B"/>
                <rect x="205" y="166" width="14" height="8" rx="2" fill="#163C2B"/>
                <rect x="205" y="182" width="10" height="8" rx="2" fill="#163C2B"/>
            </g>
            <g transform="rotate(26 200 84)">
                <rect x="182" y="98" width="36" height="34" rx="8" fill="#d4af37" stroke="#163C2B" stroke-width="3"/>
                <circle cx="200" cy="112" r="5" fill="#163C2B"/>
                <rect x="195" y="132" width="10" height="60" rx="3" fill="#d4af37" stroke="#163C2B" stroke-width="2.5"/>
                <rect x="181" y="164" width="14" height="8" rx="2" fill="#d4af37" stroke="#163C2B" stroke-width="2"/>
                <rect x="184" y="178" width="11" height="8" rx="2" fill="#d4af37" stroke="#163C2B" stroke-width="2"/>
            </g>
            <g>
                <path d="M200 94 L219 116 L200 138 L181 116 Z" fill="#163C2B" stroke="#d4af37" stroke-width="3" stroke-linejoin="round"/>
                <circle cx="200" cy="116" r="6" fill="#d4af37"/>
                <rect x="195" y="138" width="10" height="72" rx="3" fill="#163C2B"/>
                <rect x="205" y="174" width="16" height="9" rx="2" fill="#d4af37"/>
                <rect x="205" y="191" width="12" height="9" rx="2" fill="#d4af37"/>
            </g>
            <circle cx="200" cy="78" r="22" fill="none" stroke="#d4af37" stroke-width="5"/>
            <circle cx="200" cy="78" r="22" fill="none" stroke="#163C2B" stroke-width="2" stroke-dasharray="10 6"/>
        `)
    };

    document.querySelectorAll(".card-produto").forEach((card) => {
        const img = card.querySelector("img");
        const cat = card.getAttribute("data-categoria") || "Livro";
        if (img && !img.getAttribute("src")) {
            img.src = imagensPadrao[cat] || imagensPadrao["Livro"];
        }
    });

    function filtrarCards(resetarPagina = true) {
        if (resetarPagina) paginaAtualAcervo = 1;

        const termo = inputBuscaAcervo ? inputBuscaAcervo.value : "";
        const todosCards = Array.from(document.querySelectorAll(".card-produto"));

        const cardsFiltrados = todosCards.filter((card) => {
            const cat = card.getAttribute("data-categoria");
            const badgeStatus = card.querySelector(".status");

            const bateCategoria = (categoriaAtual === "Todos" || cat === categoriaAtual);
            const bateTexto = correspondeBusca(card.textContent, termo);

            let bateStatus = true;
            if (statusAcervoAtual === "Baixo") {
                bateStatus = badgeStatus?.classList.contains("baixo");
            } else if (statusAcervoAtual === "Esgotado") {
                bateStatus = badgeStatus?.classList.contains("esgotado");
            }

            return bateCategoria && bateTexto && bateStatus;
        });

        const totalPaginas = Math.max(1, Math.ceil(cardsFiltrados.length / ITENS_POR_PAGINA_ACERVO));
        if (paginaAtualAcervo > totalPaginas) paginaAtualAcervo = totalPaginas;

        const inicio = (paginaAtualAcervo - 1) * ITENS_POR_PAGINA_ACERVO;
        const fim = inicio + ITENS_POR_PAGINA_ACERVO;

        todosCards.forEach((card) => (card.style.display = "none"));
        cardsFiltrados.slice(inicio, fim).forEach((card) => (card.style.display = "flex"));

        const avisoVazioInicial = gridAcervo.querySelector(".aviso-acervo-vazio");
        const temFiltroAtivo = Boolean(termo || categoriaAtual !== "Todos" || statusAcervoAtual !== "Todos");

        if (avisoVazioInicial) {
            avisoVazioInicial.style.display = (todosCards.length === 0 && !temFiltroAtivo) ? "block" : "none";
        }
        vazioAcervoBox.classList.toggle("ativo", cardsFiltrados.length === 0 && (todosCards.length > 0 || temFiltroAtivo));

        renderizarControlesPaginacao(
            paginacaoAcervoContainer,
            cardsFiltrados.length,
            ITENS_POR_PAGINA_ACERVO,
            paginaAtualAcervo,
            (novaPag) => {
                paginaAtualAcervo = novaPag;
                filtrarCards(false);
            }
        );
    }

    filtrarCards(true);

    botoesFiltro.forEach((btn) => {
        btn.addEventListener("click", () => {
            botoesFiltro.forEach((b) => b.classList.remove("ativo"));
            btn.classList.add("ativo");
            categoriaAtual = btn.getAttribute("data-filtro");
            filtrarCards(true);
        });
    });

    botoesStatusAcervo.forEach((btn) => {
        btn.addEventListener("click", () => {
            botoesStatusAcervo.forEach((b) => b.classList.remove("ativo"));
            btn.classList.add("ativo");
            statusAcervoAtual = btn.getAttribute("data-status-acervo");
            filtrarCards(true);
        });
    });

    if (inputBuscaAcervo) inputBuscaAcervo.addEventListener("input", () => filtrarCards(true));
    if (formBuscaAcervo) formBuscaAcervo.addEventListener("submit", (e) => { e.preventDefault(); filtrarCards(true); });

    if (modalDetalhes) {
        function formatarVendaEmDuasLinhas(elementoId, textoVenda) {
            const el = document.getElementById(elementoId);
            if (!el) return;

            const match = textoVenda.match(/^(.+?)\s*(\(.*\))$/);
            if (match) {
                el.innerHTML = `<span class="venda-un">${match[1]}</span><span class="venda-valor">${match[2]}</span>`;
            } else {
                el.textContent = textoVenda;
            }
        }

        gridAcervo.addEventListener("click", (e) => {
            const card = e.target.closest(".card-produto");
            if (!card) return;

            cardSelecionado = card;
            const estoqueEl = card.querySelector(".status");
            const qtdRestante = estoqueEl.textContent;

            document.getElementById("det-categoria").textContent = card.getAttribute("data-categoria") || "Artigo";
            document.getElementById("det-titulo").textContent = card.querySelector("h3").textContent;
            document.getElementById("det-autor").textContent = card.querySelector(".card-produto-autor").textContent;
            document.getElementById("det-preco").textContent = card.querySelector(".card-produto-preco").textContent;
            document.getElementById("det-imagem").src = card.querySelector("img").src;

            const detEstoque = document.getElementById("det-estoque");
            detEstoque.textContent = `${qtdRestante} restantes`;
            detEstoque.className = estoqueEl.className;

            formatarVendaEmDuasLinhas("det-venda-1d", card.getAttribute("data-venda-1d") || "0 un.");
            formatarVendaEmDuasLinhas("det-venda-7d", card.getAttribute("data-venda-7d") || "0 un.");
            formatarVendaEmDuasLinhas("det-venda-30d", card.getAttribute("data-venda-30d") || "0 un.");

            document.getElementById("det-total-entrou").textContent = card.getAttribute("data-total-entrou") || qtdRestante;
            document.getElementById("det-total-saiu").textContent = card.getAttribute("data-total-saiu") || "0 un.";
            document.getElementById("det-qtd-restante").textContent = qtdRestante;
            document.getElementById("det-lucro-item").textContent = card.getAttribute("data-lucro") || "R$ 0,00";

            document.getElementById("det-data").textContent = card.getAttribute("data-data") || "--/--/----";
            document.getElementById("det-usuario").textContent = card.getAttribute("data-usuario") || "Meu nome";
            document.getElementById("det-ultima-edicao").textContent = card.getAttribute("data-ultima-edicao") || card.getAttribute("data-data") || "--/--/----";
            document.getElementById("det-editado-por").textContent = card.getAttribute("data-editado-por") || card.getAttribute("data-usuario") || "Meu nome";
            document.getElementById("det-qtd-acao").textContent = card.getAttribute("data-qtd-ultima-acao") || `+${qtdRestante}`;

            document.getElementById("det-observacoes").textContent = card.getAttribute("data-obs") || card.querySelector(".card-produto-desc").textContent;

            const btnMovItem = document.getElementById("btn-movimentar-item");
            if (btnMovItem) {
                const prodId = card.getAttribute("data-id") || "";
                btnMovItem.href = prodId ? `/movimentacoes/?item=${prodId}` : "/movimentacoes/";
            }

            modalDetalhes.classList.add("ativo");
        });

        const btnFecharDetalhes = document.getElementById("btn-fechar-detalhes");
        if (btnFecharDetalhes) btnFecharDetalhes.addEventListener("click", () => modalDetalhes.classList.remove("ativo"));
        modalDetalhes.addEventListener("click", (e) => { if (e.target === modalDetalhes) modalDetalhes.classList.remove("ativo"); });

        const btnEditarItem = document.getElementById("btn-editar-item");
        if (btnEditarItem) {
            btnEditarItem.addEventListener("click", () => {
                const grupoEstoque = document.getElementById("grupo-estoque-modal");
                if (grupoEstoque) grupoEstoque.style.display = "none";
                if (!cardSelecionado || !modalAdicionar) return;
                const produtoId = cardSelecionado.getAttribute("data-id");
                const formAc = document.getElementById("form-adicionar-acervo");
                if (formAc && produtoId) {
                    formAc.action = `/acervo/editar/${produtoId}/`;
                }

                document.getElementById("item-titulo").value = cardSelecionado.querySelector("h3").textContent;
                document.getElementById("item-categoria").value = cardSelecionado.getAttribute("data-categoria");
                document.getElementById("item-autor").value = cardSelecionado.querySelector(".card-produto-autor").textContent;
                document.getElementById("item-desc").value = cardSelecionado.querySelector(".card-produto-desc").textContent;
                document.getElementById("item-estoque").value = parseInt(cardSelecionado.querySelector(".status").textContent, 10) || 0;

                const campoOrigem = document.getElementById("item-origem");
                if (campoOrigem) {
                    campoOrigem.value = cardSelecionado.getAttribute("data-origem") || "Compra";
                }

                const precoAttr = cardSelecionado.getAttribute("data-preco");
                if (precoAttr) {
                    document.getElementById("item-preco").value = parseFloat(precoAttr).toFixed(2);
                } else {
                    const precoTexto = cardSelecionado.querySelector(".card-produto-preco").textContent
                        .replace("R$", "").trim();
                    const normalizado = precoTexto.includes(",")
                        ? precoTexto.replace(/\./g, "").replace(",", ".")
                        : precoTexto;
                    document.getElementById("item-preco").value = (parseFloat(normalizado) || 0).toFixed(2);
                }

                const campoObs = document.getElementById("item-obs");
                if (campoObs) campoObs.value = cardSelecionado.getAttribute("data-obs") || "";

                const srcAtual = cardSelecionado.querySelector("img").src;
                if (srcAtual.startsWith("data:image/svg+xml")) {
                    limparFotoUpload();
                } else {
                    imagemCarregadaBase64 = srcAtual;
                    if (imgPreview && boxPreview) {
                        imgPreview.src = srcAtual;
                        boxPreview.style.display = "flex";
                    }
                }

                cardSelecionado.setAttribute("data-editando", "true");
                modalDetalhes.classList.remove("ativo");
                modalAdicionar.classList.add("ativo");
            });
        }
    }
}

// ==========================================
// 6. PÁGINA GESTÃO DE VENDAS (Exclusivo #tabela-gestao)
// ==========================================
const tabelaGestao = document.getElementById("tabela-gestao");

if (tabelaGestao) {
    const tbodyGestao = tabelaGestao.querySelector("tbody");
    const botoesCatGestao = document.querySelectorAll("[data-cat-gestao]");
    const botoesTipoGestao = document.querySelectorAll("[data-tipo-gestao]");
    const inputBuscaGestao = document.getElementById("input-busca-gestao");
    const formBuscaGestao = document.getElementById("form-busca-gestao");
    const inputDataGestao = document.getElementById("filtro-data-gestao");
    const btnLimparData = document.getElementById("btn-limpar-data");

    const ITENS_POR_PAGINA_GESTAO = 10;
    let paginaAtualGestao = 1;
    let catGestaoAtual = "Tudo";
    let tipoGestaoAtual = "Todos";
    let dataGestaoAtual = "";

    const vazioGestaoBox = criarCaixaNaoEncontrado(() => {
        if (inputBuscaGestao) inputBuscaGestao.value = "";
        if (inputDataGestao) inputDataGestao.value = "";
        if (btnLimparData) btnLimparData.style.display = "none";
        catGestaoAtual = "Tudo";
        tipoGestaoAtual = "Todos";
        dataGestaoAtual = "";
        botoesCatGestao.forEach((b) => b.classList.toggle("ativo", b.getAttribute("data-cat-gestao") === "Tudo"));
        botoesTipoGestao.forEach((b) => b.classList.toggle("ativo", b.getAttribute("data-tipo-gestao") === "Todos"));
        atualizarTabelaGestao(true);
    });
    tabelaGestao.parentElement.insertAdjacentElement("afterend", vazioGestaoBox);

    const paginacaoGestaoContainer = document.createElement("div");
    paginacaoGestaoContainer.className = "paginacao-container";
    vazioGestaoBox.insertAdjacentElement("afterend", paginacaoGestaoContainer);

    function atualizarTabelaGestao(resetarPagina = false) {
        if (resetarPagina) paginaAtualGestao = 1;

        const termo = inputBuscaGestao ? inputBuscaGestao.value : "";
        const todasLinhas = Array.from(tbodyGestao.querySelectorAll("tr"));

        const linhasFiltradas = todasLinhas.filter((linha) => {
            const cat = linha.getAttribute("data-categoria");
            const tipo = linha.getAttribute("data-tipo");
            const iso = linha.getAttribute("data-iso") || "";
            const valorNum = parseFloat(linha.getAttribute("data-valor"));

            const bateCat = (catGestaoAtual === "Tudo" || cat === catGestaoAtual);
            const bateTipo = (tipoGestaoAtual === "Todos" || tipo === tipoGestaoAtual);
            const bateData = (!dataGestaoAtual || iso === dataGestaoAtual);
            const bateBusca = correspondeBusca(linha.textContent, termo, valorNum);

            return bateCat && bateTipo && bateData && bateBusca;
        });

        const totalPaginas = Math.max(1, Math.ceil(linhasFiltradas.length / ITENS_POR_PAGINA_GESTAO));
        if (paginaAtualGestao > totalPaginas) paginaAtualGestao = totalPaginas;

        const inicio = (paginaAtualGestao - 1) * ITENS_POR_PAGINA_GESTAO;
        const fim = inicio + ITENS_POR_PAGINA_GESTAO;

        todasLinhas.forEach((l) => (l.style.display = "none"));
        linhasFiltradas.slice(inicio, fim).forEach((l) => (l.style.display = ""));

        vazioGestaoBox.classList.toggle("ativo", linhasFiltradas.length === 0);

        renderizarControlesPaginacao(
            paginacaoGestaoContainer,
            linhasFiltradas.length,
            ITENS_POR_PAGINA_GESTAO,
            paginaAtualGestao,
            (novaPag) => {
                paginaAtualGestao = novaPag;
                atualizarTabelaGestao(false);
            }
        );
    }

    botoesCatGestao.forEach((btn) => {
        btn.addEventListener("click", () => {
            botoesCatGestao.forEach((b) => b.classList.remove("ativo"));
            btn.classList.add("ativo");
            catGestaoAtual = btn.getAttribute("data-cat-gestao");
            atualizarTabelaGestao(true);
        });
    });

    botoesTipoGestao.forEach((btn) => {
        btn.addEventListener("click", () => {
            botoesTipoGestao.forEach((b) => b.classList.remove("ativo"));
            btn.classList.add("ativo");
            tipoGestaoAtual = btn.getAttribute("data-tipo-gestao");
            atualizarTabelaGestao(true);
        });
    });

    if (inputDataGestao) {
        inputDataGestao.addEventListener("change", () => {
            dataGestaoAtual = inputDataGestao.value;
            if (btnLimparData) btnLimparData.style.display = dataGestaoAtual ? "inline-block" : "none";
            atualizarTabelaGestao(true);
        });
    }

    if (btnLimparData && inputDataGestao) {
        btnLimparData.addEventListener("click", () => {
            inputDataGestao.value = "";
            dataGestaoAtual = "";
            btnLimparData.style.display = "none";
            atualizarTabelaGestao(true);
        });
    }

    if (inputBuscaGestao) inputBuscaGestao.addEventListener("input", () => atualizarTabelaGestao(true));
    if (formBuscaGestao) formBuscaGestao.addEventListener("submit", (e) => { e.preventDefault(); atualizarTabelaGestao(true); });

    atualizarTabelaGestao(true);

    const listaVendidos = document.getElementById("lista-cards-vendidos");
    if (listaVendidos) {
        const cards = Array.from(listaVendidos.querySelectorAll(".card-vendido"));
        cards.slice(10).forEach((cardExtra) => cardExtra.remove());
    }

    const asideVendidos = document.getElementById("aside-vendidos");
    const btnHistoricoMobile = document.getElementById("btn-historico-mobile");
    const btnFecharVendidos = document.getElementById("btn-fechar-vendidos");

    if (btnHistoricoMobile && asideVendidos && overlay) {
        btnHistoricoMobile.addEventListener("click", () => {
            asideVendidos.classList.add("aberto");
            overlay.classList.add("ativo");
        });
    }

    if (btnFecharVendidos && asideVendidos && overlay) {
        btnFecharVendidos.addEventListener("click", () => {
            asideVendidos.classList.remove("aberto");
            overlay.classList.remove("ativo");
        });
    }

    if (overlay && asideVendidos) {
        overlay.addEventListener("click", () => asideVendidos.classList.remove("aberto"));
    }
}

// ==========================================
// 7. MODAL BALANÇO: LUCROS E GASTOS TOTAIS
// ==========================================
const btnAbrirBalanco = document.getElementById("btn-abrir-balanco");
const modalBalanco = document.getElementById("modal-balanco");
const btnFecharBalanco = document.getElementById("btn-fechar-balanco");
const tabelaBalanco = document.getElementById("tabela-balanco");

if (btnAbrirBalanco && modalBalanco && tabelaBalanco) {
    const tbodyBalanco = tabelaBalanco.querySelector("tbody");
    const inputDataInicio = document.getElementById("balanco-data-inicio");
    const inputDataFim = document.getElementById("balanco-data-fim");
    const inputBuscaBalanco = document.getElementById("input-busca-balanco");
    const botoesCatBalanco = document.querySelectorAll("[data-cat-balanco]");
    const botoesTipoBalanco = document.querySelectorAll("[data-tipo-balanco]");
    const elTotalLucro = document.getElementById("total-lucro-periodo");
    const elTotalGasto = document.getElementById("total-gasto-periodo");
    const elTextoPeriodo = document.getElementById("texto-periodo-balanco");

    const ITENS_POR_PAGINA_BALANCO = 10;
    let paginaAtualBalanco = 1;
    let catBalancoAtual = "Tudo";
    let tipoBalancoAtual = "Todos";
    const isoHoje = obterDataLocalISO();

    if (inputDataInicio && inputDataFim) {
        inputDataInicio.removeAttribute("min");
        inputDataInicio.max = isoHoje;
        inputDataInicio.value = "";
        inputDataFim.removeAttribute("min");
        inputDataFim.max = isoHoje;
        inputDataFim.value = isoHoje;
    }

    function calcularTextoPeriodo(dtIni, dtFim) {
        if (!dtIni && !dtFim) return "Todo o histórico";
        if (!dtIni && dtFim) {
            const [a, m, d] = dtFim.split("-");
            return `Desde o início até ${d}/${m}/${a}`;
        }
        const inicio = new Date(dtIni + "T00:00:00");
        const fim = new Date((dtFim || isoHoje) + "T00:00:00");
        const diffDias = Math.round((fim - inicio) / (1000 * 60 * 60 * 24)) + 1;
        if (diffDias <= 1) return "1 dia";
        if (diffDias < 30) return `${diffDias} dias`;

        const anos = Math.floor(diffDias / 365);
        const restoAnos = diffDias % 365;
        const meses = Math.floor(restoAnos / 30);
        const dias = restoAnos % 30;
        const partes = [];
        if (anos > 0) partes.push(anos === 1 ? "1 ano" : `${anos} anos`);
        if (meses > 0) partes.push(meses === 1 ? "1 mês" : `${meses} meses`);
        if (dias > 0 && anos === 0) partes.push(dias === 1 ? "1 dia" : `${dias} dias`);
        return partes.join(" e ");
    }

    const vazioBalancoBox = criarCaixaNaoEncontrado(() => {
        if (inputBuscaBalanco) inputBuscaBalanco.value = "";
        if (inputDataInicio) inputDataInicio.value = "";
        if (inputDataFim) inputDataFim.value = "";
        catBalancoAtual = "Tudo";
        tipoBalancoAtual = "Todos";
        botoesCatBalanco.forEach((b) => b.classList.toggle("ativo", b.getAttribute("data-cat-balanco") === "Tudo"));
        botoesTipoBalanco.forEach((b) => b.classList.toggle("ativo", b.getAttribute("data-tipo-balanco") === "Todos"));
        filtrarTabelaBalanco(true);
    });
    tabelaBalanco.parentElement.insertAdjacentElement("afterend", vazioBalancoBox);

    const paginacaoBalancoContainer = document.createElement("div");
    paginacaoBalancoContainer.className = "paginacao-container";
    vazioBalancoBox.insertAdjacentElement("afterend", paginacaoBalancoContainer);

    function filtrarTabelaBalanco(resetarPagina = true) {
        if (resetarPagina) paginaAtualBalanco = 1;

        const termo = inputBuscaBalanco ? inputBuscaBalanco.value : "";
        const dtIni = inputDataInicio ? inputDataInicio.value : "";
        const dtFim = inputDataFim ? inputDataFim.value : "";
        const todasLinhas = Array.from(tbodyBalanco.querySelectorAll("tr"));

        if (elTextoPeriodo) elTextoPeriodo.textContent = calcularTextoPeriodo(dtIni, dtFim);

        let somaLucros = 0;
        let somaGastos = 0;

        const linhasFiltradas = todasLinhas.filter((linha) => {
            const cat = linha.getAttribute("data-categoria");
            const tipo = linha.getAttribute("data-tipo");
            const iso = linha.getAttribute("data-iso") || "";
            const valorNum = parseFloat(linha.getAttribute("data-valor")) || 0;

            const bateCat = (catBalancoAtual === "Tudo" || cat === catBalancoAtual);
            const bateTipo = (tipoBalancoAtual === "Todos" || tipo === tipoBalancoAtual);
            const bateIntervalo = (!dtIni || iso >= dtIni) && (!dtFim || iso <= dtFim);
            const bateBusca = correspondeBusca(linha.textContent, termo, valorNum);

            const mostrar = bateCat && bateTipo && bateIntervalo && bateBusca;
            if (mostrar) {
                const textoLinha = normalizarTexto(linha.textContent);
                const isDoacao = linha.getAttribute("data-doacao") === "true" || textoLinha.includes("(doacao)");

                if (tipo === "Saida") {
                    somaLucros += valorNum;
                } else if (tipo === "Entrada" && !isDoacao) {
                    somaGastos += valorNum;
                }
            }
            return mostrar;
        });

        const totalPaginas = Math.max(1, Math.ceil(linhasFiltradas.length / ITENS_POR_PAGINA_BALANCO));
        if (paginaAtualBalanco > totalPaginas) paginaAtualBalanco = totalPaginas;

        const inicio = (paginaAtualBalanco - 1) * ITENS_POR_PAGINA_BALANCO;
        const fim = inicio + ITENS_POR_PAGINA_BALANCO;

        todasLinhas.forEach((l) => (l.style.display = "none"));
        linhasFiltradas.slice(inicio, fim).forEach((l) => (l.style.display = ""));

        if (elTotalLucro) elTotalLucro.textContent = somaLucros.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
        if (elTotalGasto) elTotalGasto.textContent = somaGastos.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
        vazioBalancoBox.classList.toggle("ativo", linhasFiltradas.length === 0);

        renderizarControlesPaginacao(
            paginacaoBalancoContainer,
            linhasFiltradas.length,
            ITENS_POR_PAGINA_BALANCO,
            paginaAtualBalanco,
            (novaPag) => {
                paginaAtualBalanco = novaPag;
                filtrarTabelaBalanco(false);
            }
        );
    }

    function abrirModalBalanco() { filtrarTabelaBalanco(true); modalBalanco.classList.add("ativo"); }
    btnAbrirBalanco.addEventListener("click", abrirModalBalanco);
    btnAbrirBalanco.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrirModalBalanco(); } });
    if (btnFecharBalanco) btnFecharBalanco.addEventListener("click", () => modalBalanco.classList.remove("ativo"));
    modalBalanco.addEventListener("click", (e) => { if (e.target === modalBalanco) modalBalanco.classList.remove("ativo"); });

    if (inputDataInicio) inputDataInicio.addEventListener("change", () => { if (inputDataFim && inputDataFim.value && inputDataInicio.value > inputDataFim.value) inputDataFim.value = inputDataInicio.value; filtrarTabelaBalanco(true); });
    if (inputDataFim) inputDataFim.addEventListener("change", () => { if (inputDataInicio && inputDataInicio.value && inputDataFim.value < inputDataInicio.value) inputDataInicio.value = inputDataFim.value; filtrarTabelaBalanco(true); });
    botoesCatBalanco.forEach((btn) => btn.addEventListener("click", () => { botoesCatBalanco.forEach((b) => b.classList.remove("ativo")); btn.classList.add("ativo"); catBalancoAtual = btn.getAttribute("data-cat-balanco"); filtrarTabelaBalanco(true); }));
    botoesTipoBalanco.forEach((btn) => btn.addEventListener("click", () => { botoesTipoBalanco.forEach((b) => b.classList.remove("ativo")); btn.classList.add("ativo"); tipoBalancoAtual = btn.getAttribute("data-tipo-balanco"); filtrarTabelaBalanco(true); }));
    if (inputBuscaBalanco) inputBuscaBalanco.addEventListener("input", () => filtrarTabelaBalanco(true));
}


// ==========================================
// 8. PÁGINA VENDAS / PDV + HISTÓRICO (vendas.html)
// ==========================================
const gridPdv = document.getElementById("grid-pdv");

if (gridPdv) {
    const botoesFiltroPdv = document.querySelectorAll("[data-filtro-pdv]");
    const inputBuscaPdv = document.getElementById("input-busca-pdv");
    const formBuscaPdv = document.getElementById("form-busca-pdv");
    const listaCarrinhoEl = document.getElementById("lista-itens-carrinho");
    const msgCarrinhoVazio = document.getElementById("msg-carrinho-vazio");
    const contadorItensEl = document.getElementById("contador-itens-carrinho");
    const badgeCarrinhoQtd = document.getElementById("badge-carrinho-qtd");
    const selectPagamento = document.getElementById("pdv-pagamento");
    const inputDesconto = document.getElementById("pdv-desconto");
    const boxValorRecebido = document.getElementById("box-valor-recebido");
    const inputRecebido = document.getElementById("pdv-recebido");
    const boxTroco = document.getElementById("box-troco-pdv");
    const valorTrocoEl = document.getElementById("valor-troco-pdv");
    const valorTotalEl = document.getElementById("valor-total-pdv");
    const btnFinalizarVenda = document.getElementById("btn-finalizar-venda");
    const btnLimparCarrinho = document.getElementById("btn-limpar-carrinho");
    const modalComprovante = document.getElementById("modal-comprovante");
    const btnFecharComprovante = document.getElementById("btn-fechar-comprovante");
    const btnNovaVenda = document.getElementById("btn-nova-venda");

    let categoriaPdvAtual = "Todos";
    let carrinho = [];

    const svgNsPdv = ["http://", "www.w3.org", "/2000/svg"].join("");
    const svgPdvUri = (c) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="${svgNsPdv}" viewBox="0 0 400 260" width="400" height="260">${c}</svg>`);
    const svgsPdv = {
        "Livro": svgPdvUri(`
            <rect width="400" height="260" fill="#eef2f0"/>
            <circle cx="200" cy="130" r="85" fill="#163C2B" opacity="0.08"/>
            <rect x="135" y="55" width="130" height="150" rx="8" fill="#163C2B"/>
            <rect x="135" y="55" width="18" height="150" rx="4" fill="#0f291d"/>
            <rect x="155" y="62" width="103" height="136" rx="4" fill="#fdfdfb"/>
            <rect x="150" y="58" width="106" height="144" rx="5" fill="#1e4d38"/>
            <rect x="165" y="76" width="76" height="48" rx="3" fill="none" stroke="#d4af37" stroke-width="2"/>
            <line x1="178" y1="94" x2="228" y2="94" stroke="#d4af37" stroke-width="2.5" stroke-linecap="round"/>
            <line x1="186" y1="106" x2="220" y2="106" stroke="#d4af37" stroke-width="2" stroke-linecap="round"/>
            <polygon points="225,202 225,222 233,215 241,222 241,202" fill="#d4af37"/>
        `),
        "Artigo Religioso": svgPdvUri(`
            <rect width="400" height="260" fill="#eef2f0"/>
            <circle cx="200" cy="130" r="85" fill="#163C2B" opacity="0.08"/>
            <path d="M200 84 C182 64 156 76 174 92 L200 92 Z" fill="none" stroke="#d4af37" stroke-width="3.5" stroke-linejoin="round"/>
            <path d="M200 84 C218 64 244 76 226 92 L200 92 Z" fill="none" stroke="#d4af37" stroke-width="3.5" stroke-linejoin="round"/>
            <rect x="136" y="92" width="128" height="24" rx="5" fill="#163C2B"/>
            <rect x="144" y="116" width="112" height="86" rx="6" fill="#ffffff" stroke="#163C2B" stroke-width="3"/>
            <rect x="192" y="92" width="16" height="110" fill="#d4af37"/>
            <circle cx="200" cy="158" r="14" fill="#163C2B" stroke="#d4af37" stroke-width="2.5"/>
            <path d="M200 150 L202 156 L208 158 L202 160 L200 166 L198 160 L192 158 L198 156 Z" fill="#d4af37"/>
        `),
        "Afins": svgPdvUri(`
            <rect width="400" height="260" fill="#eef2f0"/>
            <circle cx="200" cy="130" r="85" fill="#163C2B" opacity="0.08"/>
            <g transform="rotate(-26 200 84)">
                <circle cx="200" cy="116" r="19" fill="#ffffff" stroke="#163C2B" stroke-width="3.5"/>
                <circle cx="200" cy="116" r="6" fill="#eef2f0" stroke="#163C2B" stroke-width="2.5"/>
                <rect x="195" y="135" width="10" height="62" rx="3" fill="#163C2B"/>
                <rect x="205" y="166" width="14" height="8" rx="2" fill="#163C2B"/>
                <rect x="205" y="182" width="10" height="8" rx="2" fill="#163C2B"/>
            </g>
            <g transform="rotate(26 200 84)">
                <rect x="182" y="98" width="36" height="34" rx="8" fill="#d4af37" stroke="#163C2B" stroke-width="3"/>
                <circle cx="200" cy="112" r="5" fill="#163C2B"/>
                <rect x="195" y="132" width="10" height="60" rx="3" fill="#d4af37" stroke="#163C2B" stroke-width="2.5"/>
                <rect x="181" y="164" width="14" height="8" rx="2" fill="#d4af37" stroke="#163C2B" stroke-width="2"/>
                <rect x="184" y="178" width="11" height="8" rx="2" fill="#d4af37" stroke="#163C2B" stroke-width="2"/>
            </g>
            <g>
                <path d="M200 94 L219 116 L200 138 L181 116 Z" fill="#163C2B" stroke="#d4af37" stroke-width="3" stroke-linejoin="round"/>
                <circle cx="200" cy="116" r="6" fill="#d4af37"/>
                <rect x="195" y="138" width="10" height="72" rx="3" fill="#163C2B"/>
                <rect x="205" y="174" width="16" height="9" rx="2" fill="#d4af37"/>
                <rect x="205" y="191" width="12" height="9" rx="2" fill="#d4af37"/>
            </g>
            <circle cx="200" cy="78" r="22" fill="none" stroke="#d4af37" stroke-width="5"/>
            <circle cx="200" cy="78" r="22" fill="none" stroke="#163C2B" stroke-width="2" stroke-dasharray="10 6"/>
        `)
    };


    function atualizarVisualCardsPdv() {
        document.querySelectorAll(".card-pdv").forEach((card) => {
            const img = card.querySelector("img");
            const cat = card.getAttribute("data-categoria") || "Livro";
            if (img && !img.getAttribute("src")) img.src = svgsPdv[cat] || svgsPdv["Livro"];
            const est = parseInt(card.getAttribute("data-estoque"), 10) || 0;
            card.classList.toggle("esgotado-item", est <= 0);
        });
    }
    atualizarVisualCardsPdv();

    const vazioPdvBox = criarCaixaNaoEncontrado(() => {
        if (inputBuscaPdv) inputBuscaPdv.value = "";
        categoriaPdvAtual = "Todos";
        botoesFiltroPdv.forEach((b) => b.classList.toggle("ativo", b.getAttribute("data-filtro-pdv") === "Todos"));
        filtrarProdutosPdv();
    });
    gridPdv.insertAdjacentElement("afterend", vazioPdvBox);

    function filtrarProdutosPdv() {
        const termo = inputBuscaPdv ? inputBuscaPdv.value : "";
        let visiveis = 0;
        document.querySelectorAll(".card-pdv").forEach((card) => {
            const cat = card.getAttribute("data-categoria");
            const preco = parseFloat(card.getAttribute("data-preco"));
            const mostrar = (categoriaPdvAtual === "Todos" || cat === categoriaPdvAtual) && correspondeBusca(card.textContent, termo, preco);
            card.style.display = mostrar ? "flex" : "none";
            if (mostrar) visiveis++;
        });
        vazioPdvBox.classList.toggle("ativo", visiveis === 0);
    }

    botoesFiltroPdv.forEach((btn) => btn.addEventListener("click", () => { botoesFiltroPdv.forEach((b) => b.classList.remove("ativo")); btn.classList.add("ativo"); categoriaPdvAtual = btn.getAttribute("data-filtro-pdv"); filtrarProdutosPdv(); }));
    if (inputBuscaPdv) inputBuscaPdv.addEventListener("input", filtrarProdutosPdv);
    if (formBuscaPdv) formBuscaPdv.addEventListener("submit", (e) => { e.preventDefault(); filtrarProdutosPdv(); });
    const formatarMoeda = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });


    function calcularTotaisPdv() {
        const subtotal = carrinho.reduce((acc, item) => acc + item.preco * item.qtd, 0);
        const desconto = Math.max(0, parseFloat(inputDesconto?.value) || 0);
        const total = Math.max(0, subtotal - desconto);
        if (valorTotalEl) valorTotalEl.textContent = formatarMoeda(total);

        const totalUn = carrinho.reduce((acc, item) => acc + item.qtd, 0);
        if (contadorItensEl) contadorItensEl.textContent = totalUn === 1 ? "1 item selecionado" : `${totalUn} itens selecionados`;
        if (badgeCarrinhoQtd) badgeCarrinhoQtd.textContent = totalUn;
        if (btnFinalizarVenda) btnFinalizarVenda.disabled = carrinho.length === 0;

        if (selectPagamento && selectPagamento.value === "Dinheiro") {
            if (boxValorRecebido) boxValorRecebido.style.display = "flex";
            if (boxTroco) boxTroco.style.display = "flex";
            const recebido = parseFloat(inputRecebido?.value) || 0;
            if (valorTrocoEl) valorTrocoEl.textContent = formatarMoeda(Math.max(0, recebido - total));
        } else {
            if (boxValorRecebido) boxValorRecebido.style.display = "none";
            if (boxTroco) boxTroco.style.display = "none";
        }
    }

    function renderizarCarrinho() {
        listaCarrinhoEl.querySelectorAll(".item-carrinho").forEach((el) => el.remove());
        if (msgCarrinhoVazio) msgCarrinhoVazio.style.display = carrinho.length === 0 ? "flex" : "none";

        carrinho.forEach((item) => {
            const div = document.createElement("div");
            div.className = "item-carrinho";
            div.innerHTML = `<div class="item-carrinho-topo"><strong>${item.titulo}</strong><button type="button" class="btn-remover-item-carrinho" data-remover="${item.id}">&times;</button></div><div class="item-carrinho-rodape"><div class="controle-qtd-pdv"><button type="button" data-menos="${item.id}">-</button><span>${item.qtd}</span><button type="button" data-mais="${item.id}" ${item.qtd >= item.estoqueMax ? "disabled" : ""}>+</button></div><span class="item-carrinho-subtotal">${formatarMoeda(item.preco * item.qtd)}</span></div>`;
            listaCarrinhoEl.appendChild(div);
        });
        calcularTotaisPdv();
    }

    gridPdv.addEventListener("click", (e) => {
        const card = e.target.closest(".card-pdv");
        if (!card) return;
        const id = card.getAttribute("data-id");
        const estoqueMax = parseInt(card.getAttribute("data-estoque"), 10) || 0;
        if (estoqueMax <= 0) return;

        const titulo = card.querySelector("h3").textContent;
        const preco = parseFloat(card.getAttribute("data-preco")) || 0;
        const existente = carrinho.find((i) => i.id === id);
        if (existente) { if (existente.qtd < estoqueMax) existente.qtd++; }
        else carrinho.push({ id, titulo, preco, qtd: 1, estoqueMax });

        card.classList.add("adicionado-flash");
        setTimeout(() => card.classList.remove("adicionado-flash"), 250);
        renderizarCarrinho();
    });

    listaCarrinhoEl.addEventListener("click", (e) => {
        const idMais = e.target.getAttribute("data-mais");
        const idMenos = e.target.getAttribute("data-menos");
        const idRemover = e.target.getAttribute("data-remover");
        if (idMais) { const i = carrinho.find((x) => x.id === idMais); if (i && i.qtd < i.estoqueMax) i.qtd++; renderizarCarrinho(); }
        else if (idMenos) { const i = carrinho.find((x) => x.id === idMenos); if (i) { i.qtd--; if (i.qtd <= 0) carrinho = carrinho.filter((x) => x.id !== idMenos); } renderizarCarrinho(); }
        else if (idRemover) { carrinho = carrinho.filter((x) => x.id !== idRemover); renderizarCarrinho(); }
    });

    if (selectPagamento) selectPagamento.addEventListener("change", calcularTotaisPdv);
    if (inputDesconto) inputDesconto.addEventListener("input", calcularTotaisPdv);
    if (inputRecebido) inputRecebido.addEventListener("input", calcularTotaisPdv);
    if (btnLimparCarrinho) btnLimparCarrinho.addEventListener("click", () => { carrinho = []; if (inputDesconto) inputDesconto.value = ""; if (inputRecebido) inputRecebido.value = ""; const cli = document.getElementById("pdv-cliente"); if (cli) cli.value = ""; renderizarCarrinho(); });


    if (btnFinalizarVenda && modalComprovante) {
        btnFinalizarVenda.addEventListener("click", async () => {
            if (carrinho.length === 0) return;
            const subtotal = carrinho.reduce((acc, i) => acc + i.preco * i.qtd, 0);
            const desconto = Math.max(0, parseFloat(inputDesconto?.value) || 0);
            const total = Math.max(0, subtotal - desconto);
            const pagamento = selectPagamento ? selectPagamento.value : "Pix";
            const recebidoVal = pagamento === "Dinheiro" ? (parseFloat(inputRecebido?.value) || 0) : null;
            const trocoVal = (pagamento === "Dinheiro" && recebidoVal > 0) ? Math.max(0, recebidoVal - total) : null;
            const clienteInfo = document.getElementById("pdv-cliente")?.value.trim() || "Não informado";
            const csrfToken = document.querySelector('[name="csrfmiddlewaretoken"]')?.value || "";

            btnFinalizarVenda.disabled = true;
            btnFinalizarVenda.textContent = "Registrando venda...";

            try {
                const resposta = await fetch("/vendas/finalizar/", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRFToken": csrfToken
                    },
                    body: JSON.stringify({
                        itens: carrinho.map((i) => ({ id: i.id, qtd: i.qtd })),
                        cliente: clienteInfo,
                        pagamento: pagamento,
                        desconto: desconto,
                        recebido: recebidoVal
                    })
                });

                const dados = await resposta.json();
                if (!resposta.ok || !dados.sucesso) {
                    throw new Error(dados.erro || "Erro ao finalizar a venda.");
                }

                carrinho.forEach((item) => {
                    const card = document.querySelector(`.card-pdv[data-id="${item.id}"]`);
                    if (card) {
                        const novoEst = dados.estoques[item.id] ?? Math.max(0, item.estoqueMax - item.qtd);
                        card.setAttribute("data-estoque", novoEst);
                        const badge = card.querySelector(".status");
                        badge.textContent = `${novoEst} un.`;
                        badge.className = novoEst === 0 ? "status esgotado" : (novoEst <= 5 ? "status baixo" : "status disponivel");
                    }
                });
                atualizarVisualCardsPdv();

                const listaNotif = document.getElementById("lista-notificacoes");
                if (listaNotif) {
                    let liUltimaVenda = Array.from(listaNotif.querySelectorAll("li")).find(
                        (li) => li.querySelector("strong")?.textContent.trim() === "Última venda concluída"
                    );
                    if (!liUltimaVenda) {
                        liUltimaVenda = document.createElement("li");
                        listaNotif.appendChild(liUltimaVenda);
                    }
                    liUltimaVenda.innerHTML = `
                        <strong>Última venda concluída</strong>
                        <p>Venda de ${formatarMoeda(total)} via ${pagamento}.</p>
                        <span>${dados.data_hora}</span>
                    `;
                }


                document.getElementById("comp-data").textContent = dados.data_hora;
                document.getElementById("comp-lista-itens").innerHTML = carrinho.map((i) => `<div class="comp-linha"><span>${i.qtd}x ${i.titulo}</span><strong>${formatarMoeda(i.preco * i.qtd)}</strong></div>`).join("");

                const htmlRecebidoComp = (pagamento === "Dinheiro" && recebidoVal > 0)
                    ? `<div><strong>Valor Recebido:</strong> ${formatarMoeda(recebidoVal)}</div>`
                    : "";
                const htmlTrocoComp = (pagamento === "Dinheiro" && recebidoVal > 0)
                    ? `<div><strong>Troco:</strong> ${formatarMoeda(trocoVal)}</div>`
                    : "";

                document.getElementById("comp-resumo-pagamento").innerHTML = `
                    <div><strong>Cliente:</strong> ${clienteInfo}</div>
                    <div><strong>Vendedor:</strong> ${dados.vendedor || "Meu nome"}</div>
                    <div><strong>Forma de Pagamento:</strong> ${pagamento}</div>
                    <hr style="border: 0; border-top: 1px dashed #cfd8d3; margin: 6px 0;">
                    <div><strong>Valor Total:</strong> ${formatarMoeda(subtotal)}</div>
                    ${htmlRecebidoComp}
                    ${desconto > 0 ? `<div><strong>Desconto:</strong> - ${formatarMoeda(desconto)}</div>` : ""}
                    ${htmlTrocoComp}
                    <hr style="border: 0; border-top: 1px dashed #cfd8d3; margin: 6px 0;">
                    <div><strong>Valor Pago:</strong> ${formatarMoeda(total)}</div>
                `;

                const limparPrefixoMoeda = (val) => formatarMoeda(val).replace(/^R\$\s*/i, "");

                const tbodyHist = document.querySelector("#tabela-historico-vendas tbody");
                if (tbodyHist) {
                    const novaLinha = document.createElement("tr");
                    novaLinha.className = "linha-venda-hist";
                    novaLinha.style.cursor = "pointer";
                    novaLinha.setAttribute("data-id", dados.venda_id || "");
                    novaLinha.setAttribute("data-data", dados.data_hora);
                    novaLinha.setAttribute("data-cliente", clienteInfo);
                    novaLinha.setAttribute("data-pagamento", pagamento);
                    novaLinha.setAttribute("data-desconto", limparPrefixoMoeda(desconto));
                    novaLinha.setAttribute("data-total", limparPrefixoMoeda(total));
                    novaLinha.setAttribute("data-vendedor", dados.vendedor || "Meu nome");
                    novaLinha.setAttribute("data-iso", dados.iso_data || obterDataLocalISO());
                    novaLinha.setAttribute("data-valor", total.toFixed(2));
                    novaLinha.setAttribute("data-recebido", (pagamento === "Dinheiro" && recebidoVal > 0) ? limparPrefixoMoeda(recebidoVal) : "");
                    novaLinha.setAttribute("data-troco", (pagamento === "Dinheiro" && recebidoVal > 0) ? limparPrefixoMoeda(trocoVal) : "");
                    novaLinha.setAttribute(
                        "data-itens",
                        carrinho.map((i) => `${i.qtd}x ${i.titulo}|${limparPrefixoMoeda(i.preco * i.qtd)}`).join(";")
                    );

                    const resumoItens = carrinho.map((i) => `${i.qtd}x ${i.titulo}`).join(", ");
                    const classeStatus = pagamento === "Dinheiro" ? "baixo" : "disponivel";

                    novaLinha.innerHTML = `
                        <td><strong>${resumoItens}</strong></td>
                        <td>${clienteInfo}</td>
                        <td><span class="status ${classeStatus}">${pagamento}</span></td>
                        <td><strong>${formatarMoeda(total)}</strong></td>
                    `;
                    tbodyHist.prepend(novaLinha);
                }

                if (document.getElementById("pdv-cliente")) document.getElementById("pdv-cliente").value = "";
                carrinho = [];
                if (inputDesconto) inputDesconto.value = "";
                if (inputRecebido) inputRecebido.value = "";
                renderizarCarrinho();
                document.getElementById("aside-carrinho")?.classList.remove("aberto");
                if (overlay) overlay.classList.remove("ativo");
                modalComprovante.classList.add("ativo");
            } catch (erro) {
                mostrarModalAviso(erro.message, "Erro na venda", "erro");
            } finally {
                btnFinalizarVenda.textContent = "Finalizar Venda";
                btnFinalizarVenda.disabled = carrinho.length === 0;
            }
        });

        const fecharComp = () => modalComprovante.classList.remove("ativo");
        if (btnFecharComprovante) btnFecharComprovante.addEventListener("click", fecharComp);
        if (btnNovaVenda) btnNovaVenda.addEventListener("click", fecharComp);
        modalComprovante.addEventListener("click", (e) => { if (e.target === modalComprovante) fecharComp(); });
    }

    const asideCarrinho = document.getElementById("aside-carrinho");
    const btnAbrirCarrinhoMobile = document.getElementById("btn-abrir-carrinho-mobile");
    const btnFecharCarrinho = document.getElementById("btn-fechar-carrinho");
    if (btnAbrirCarrinhoMobile && asideCarrinho && overlay) btnAbrirCarrinhoMobile.addEventListener("click", () => { asideCarrinho.classList.add("aberto"); overlay.classList.add("ativo"); });
    if (btnFecharCarrinho && asideCarrinho && overlay) btnFecharCarrinho.addEventListener("click", () => { asideCarrinho.classList.remove("aberto"); overlay.classList.remove("ativo"); });
    if (overlay && asideCarrinho) overlay.addEventListener("click", () => asideCarrinho.classList.remove("aberto"));
}


// ==========================================
// 8.1 MODAL HISTÓRICO COMPLETO DE VENDAS (vendas.html e gestao.html)
// ==========================================
const btnAbrirHistVendas = document.getElementById("btn-abrir-historico-vendas");
const modalHistVendas = document.getElementById("modal-historico-vendas");
const btnFecharHistVendas = document.getElementById("btn-fechar-historico-vendas");
const tabelaHistVendas = document.getElementById("tabela-historico-vendas");

if (btnAbrirHistVendas && modalHistVendas && tabelaHistVendas) {
    const tbodyHistVendas = tabelaHistVendas.querySelector("tbody");
    const inputBuscaHist = document.getElementById("input-busca-hist-vendas");
    const botoesPagHist = document.querySelectorAll("[data-pag-hist]");
    const inputDataHist = document.getElementById("filtro-data-hist-vendas");
    const btnLimparDataHist = document.getElementById("btn-limpar-data-hist");
    let pagHistAtual = "Todos", dataHistAtual = "";

    const vazioHistBox = criarCaixaNaoEncontrado(() => {
        if (inputBuscaHist) inputBuscaHist.value = "";
        if (inputDataHist) inputDataHist.value = "";
        if (btnLimparDataHist) btnLimparDataHist.style.display = "none";
        pagHistAtual = "Todos";
        dataHistAtual = "";
        botoesPagHist.forEach((b) => b.classList.toggle("ativo", b.getAttribute("data-pag-hist") === "Todos"));
        filtrarHistoricoVendas();
    });
    tabelaHistVendas.parentElement.insertAdjacentElement("afterend", vazioHistBox);

    function filtrarHistoricoVendas() {
        const termo = inputBuscaHist ? inputBuscaHist.value : "";
        let visiveis = 0;
        Array.from(tbodyHistVendas.querySelectorAll("tr")).forEach((linha) => {
            const pag = linha.getAttribute("data-pagamento") || "";
            const iso = linha.getAttribute("data-iso") || "";
            const valor = parseFloat(linha.getAttribute("data-valor"));
            const mostrar = (pagHistAtual === "Todos" || pag.includes(pagHistAtual)) && (!dataHistAtual || iso === dataHistAtual) && correspondeBusca(linha.textContent, termo, valor);
            linha.style.display = mostrar ? "" : "none";
            if (mostrar) visiveis++;
        });
        vazioHistBox.classList.toggle("ativo", visiveis === 0);
    }

    btnAbrirHistVendas.addEventListener("click", () => {
        document.getElementById("aside-vendidos")?.classList.remove("aberto");
        if (overlay) overlay.classList.remove("ativo");

        filtrarHistoricoVendas();
        modalHistVendas.classList.add("ativo");
    });

    if (btnFecharHistVendas) {
        btnFecharHistVendas.addEventListener("click", () => modalHistVendas.classList.remove("ativo"));
    }

    modalHistVendas.addEventListener("click", (e) => {
        if (e.target === modalHistVendas) modalHistVendas.classList.remove("ativo");
    });

    botoesPagHist.forEach((btn) => {
        btn.addEventListener("click", () => {
            botoesPagHist.forEach((b) => b.classList.remove("ativo"));
            btn.classList.add("ativo");
            pagHistAtual = btn.getAttribute("data-pag-hist");
            filtrarHistoricoVendas();
        });
    });

    if (inputDataHist) {
        inputDataHist.addEventListener("change", () => {
            dataHistAtual = inputDataHist.value;
            if (btnLimparDataHist) btnLimparDataHist.style.display = dataHistAtual ? "inline-block" : "none";
            filtrarHistoricoVendas();
        });
    }

    if (btnLimparDataHist && inputDataHist) {
        btnLimparDataHist.addEventListener("click", () => {
            inputDataHist.value = "";
            dataHistAtual = "";
            btnLimparDataHist.style.display = "none";
            filtrarHistoricoVendas();
        });
    }

    if (inputBuscaHist) {
        inputBuscaHist.addEventListener("input", filtrarHistoricoVendas);
    }
}




// ==========================================
// 9. PÁGINA DE LOGIN (login.html - Mostrar Senha)
// ==========================================
const btnMostrarSenha = document.getElementById("btn-mostrar-senha");
const inputSenhaLogin = document.getElementById("login-senha");

if (btnMostrarSenha && inputSenhaLogin) {
    const svgOlhoAberto = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
    const svgOlhoFechado = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;

    btnMostrarSenha.addEventListener("click", () => {
        const mostrando = inputSenhaLogin.type === "text";
        inputSenhaLogin.type = mostrando ? "password" : "text";
        btnMostrarSenha.innerHTML = mostrando ? svgOlhoAberto : svgOlhoFechado;
        btnMostrarSenha.classList.toggle("ativo", !mostrando);
    });
}

// ==========================================
// 10. ATUALIZAR PAGINAÇÃO AO CRUZAR BREAKPOINTS
// ==========================================
let ultimoLimiteBotoes = null;
function verificarTamanhoPaginacao() {
    let limiteAtual = 10;
    if (window.matchMedia("(max-width: 600px)").matches) limiteAtual = 3;
    else if (window.matchMedia("(max-width: 950px)").matches) limiteAtual = 5;
    if (limiteAtual === ultimoLimiteBotoes) return;
    ultimoLimiteBotoes = limiteAtual;
    if (tbodyHome) atualizarTabelaHome(false);
    if (tabelaGestao) document.querySelector("#tabela-gestao ~ .paginacao-container .btn-pagina.ativo")?.click();
    if (tabelaBalanco) document.querySelector("#tabela-balanco ~ .paginacao-container .btn-pagina.ativo")?.click();
    document.querySelector("#grid-acervo ~ .paginacao-container .btn-pagina.ativo")?.click();
    document.querySelector("#tabela-movimentacoes ~ .paginacao-container .btn-pagina.ativo")?.click();
}
window.addEventListener("resize", verificarTamanhoPaginacao);
verificarTamanhoPaginacao();



// ==========================================
// 11. PÁGINA MOVIMENTAÇÕES (movimentacoes.html)
// ==========================================
const tabelaMov = document.getElementById("tabela-movimentacoes");

if (tabelaMov) {
    const tbodyMov = tabelaMov.querySelector("tbody");
    const inputBuscaMov = document.getElementById("input-busca-mov");
    const formBuscaMov = document.getElementById("form-busca-mov");
    const botoesCatMov = document.querySelectorAll("[data-cat-mov]");
    const botoesAcaoMov = document.querySelectorAll("[data-acao-mov]");
    const inputDataIniMov = document.getElementById("mov-data-inicio");
    const inputDataFimMov = document.getElementById("mov-data-fim");
    const btnLimparPeriodoMov = document.getElementById("btn-limpar-periodo-mov");

    const ITENS_POR_PAGINA_MOV = 10;
    let paginaAtualMov = 1;
    let linhaMovSelecionada = null;

    const svgNsMov = ["http://", "www.w3.org", "/2000/svg"].join("");
    const svgMovUri = (c) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="${svgNsMov}" viewBox="0 0 400 260" width="400" height="260">${c}</svg>`);
    const imgsPadraoMov = {
        "Livro": svgMovUri(`
            <rect width="400" height="260" fill="#eef2f0"/>
            <circle cx="200" cy="130" r="85" fill="#163C2B" opacity="0.08"/>
            <rect x="135" y="55" width="130" height="150" rx="8" fill="#163C2B"/>
            <rect x="135" y="55" width="18" height="150" rx="4" fill="#0f291d"/>
            <rect x="155" y="62" width="103" height="136" rx="4" fill="#fdfdfb"/>
            <rect x="150" y="58" width="106" height="144" rx="5" fill="#1e4d38"/>
            <rect x="165" y="76" width="76" height="48" rx="3" fill="none" stroke="#d4af37" stroke-width="2"/>
            <line x1="178" y1="94" x2="228" y2="94" stroke="#d4af37" stroke-width="2.5" stroke-linecap="round"/>
            <line x1="186" y1="106" x2="220" y2="106" stroke="#d4af37" stroke-width="2" stroke-linecap="round"/>
            <polygon points="225,202 225,222 233,215 241,222 241,202" fill="#d4af37"/>
        `),
        "Artigo Religioso": svgMovUri(`
            <rect width="400" height="260" fill="#eef2f0"/>
            <circle cx="200" cy="130" r="85" fill="#163C2B" opacity="0.08"/>
            <path d="M200 84 C182 64 156 76 174 92 L200 92 Z" fill="none" stroke="#d4af37" stroke-width="3.5" stroke-linejoin="round"/>
            <path d="M200 84 C218 64 244 76 226 92 L200 92 Z" fill="none" stroke="#d4af37" stroke-width="3.5" stroke-linejoin="round"/>
            <rect x="136" y="92" width="128" height="24" rx="5" fill="#163C2B"/>
            <rect x="144" y="116" width="112" height="86" rx="6" fill="#ffffff" stroke="#163C2B" stroke-width="3"/>
            <rect x="192" y="92" width="16" height="110" fill="#d4af37"/>
            <circle cx="200" cy="158" r="14" fill="#163C2B" stroke="#d4af37" stroke-width="2.5"/>
            <path d="M200 150 L202 156 L208 158 L202 160 L200 166 L198 160 L192 158 L198 156 Z" fill="#d4af37"/>
        `),
        "Afins": svgMovUri(`
            <rect width="400" height="260" fill="#eef2f0"/>
            <circle cx="200" cy="130" r="85" fill="#163C2B" opacity="0.08"/>
            <g transform="rotate(-26 200 84)">
                <circle cx="200" cy="116" r="19" fill="#ffffff" stroke="#163C2B" stroke-width="3.5"/>
                <circle cx="200" cy="116" r="6" fill="#eef2f0" stroke="#163C2B" stroke-width="2.5"/>
                <rect x="195" y="135" width="10" height="62" rx="3" fill="#163C2B"/>
                <rect x="205" y="166" width="14" height="8" rx="2" fill="#163C2B"/>
                <rect x="205" y="182" width="10" height="8" rx="2" fill="#163C2B"/>
            </g>
            <g transform="rotate(26 200 84)">
                <rect x="182" y="98" width="36" height="34" rx="8" fill="#d4af37" stroke="#163C2B" stroke-width="3"/>
                <circle cx="200" cy="112" r="5" fill="#163C2B"/>
                <rect x="195" y="132" width="10" height="60" rx="3" fill="#d4af37" stroke="#163C2B" stroke-width="2.5"/>
                <rect x="181" y="164" width="14" height="8" rx="2" fill="#d4af37" stroke="#163C2B" stroke-width="2"/>
                <rect x="184" y="178" width="11" height="8" rx="2" fill="#d4af37" stroke="#163C2B" stroke-width="2"/>
            </g>
            <g>
                <path d="M200 94 L219 116 L200 138 L181 116 Z" fill="#163C2B" stroke="#d4af37" stroke-width="3" stroke-linejoin="round"/>
                <circle cx="200" cy="116" r="6" fill="#d4af37"/>
                <rect x="195" y="138" width="10" height="72" rx="3" fill="#163C2B"/>
                <rect x="205" y="174" width="16" height="9" rx="2" fill="#d4af37"/>
                <rect x="205" y="191" width="12" height="9" rx="2" fill="#d4af37"/>
            </g>
            <circle cx="200" cy="78" r="22" fill="none" stroke="#d4af37" stroke-width="5"/>
            <circle cx="200" cy="78" r="22" fill="none" stroke="#163C2B" stroke-width="2" stroke-dasharray="10 6"/>
        `)
    };


    tbodyMov.querySelectorAll("img[data-img-cat]").forEach((img) => {
        if (!img.getAttribute("src")) {
            const cat = img.getAttribute("data-img-cat") || "Livro";
            img.src = imgsPadraoMov[cat] || imgsPadraoMov["Livro"];
        }
    });


    const vazioMovBox = criarCaixaNaoEncontrado(() => {
        if (inputBuscaMov) inputBuscaMov.value = "";
        if (inputDataIniMov) inputDataIniMov.value = "";
        if (inputDataFimMov) inputDataFimMov.value = "";
        if (btnLimparPeriodoMov) btnLimparPeriodoMov.style.display = "none";

        botoesCatMov.forEach((b) => b.classList.toggle("ativo", b.getAttribute("data-cat-mov") === "Tudo"));
        botoesAcaoMov.forEach((b) => b.classList.add("ativo"));
        atualizarTabelaMov(true);
    });
    tabelaMov.parentElement.insertAdjacentElement("afterend", vazioMovBox);

    const paginacaoMovContainer = document.createElement("div");
    paginacaoMovContainer.className = "paginacao-container";
    vazioMovBox.insertAdjacentElement("afterend", paginacaoMovContainer);

    botoesCatMov.forEach((btn) => {
        btn.addEventListener("click", () => {
            const cat = btn.getAttribute("data-cat-mov");
            const btnTudo = document.querySelector('[data-cat-mov="Tudo"]');
            const outros = Array.from(botoesCatMov).filter((b) => b.getAttribute("data-cat-mov") !== "Tudo");

            if (cat === "Tudo") {
                btnTudo.classList.add("ativo");
                outros.forEach((b) => b.classList.remove("ativo"));
            } else {
                btnTudo.classList.remove("ativo");
                btn.classList.toggle("ativo");
                if (!outros.some((b) => b.classList.contains("ativo"))) {
                    btnTudo.classList.add("ativo");
                }
            }
            atualizarTabelaMov(true);
        });
    });

    botoesAcaoMov.forEach((btn) => {
        btn.addEventListener("click", () => {
            btn.classList.toggle("ativo");
            if (!Array.from(botoesAcaoMov).some((b) => b.classList.contains("ativo"))) {
                btn.classList.add("ativo");
            }
            atualizarTabelaMov(true);
        });
    });

    function verificarBotaoLimparPeriodo() {
        if (!btnLimparPeriodoMov) return;
        const temData = Boolean((inputDataIniMov && inputDataIniMov.value) || (inputDataFimMov && inputDataFimMov.value));
        btnLimparPeriodoMov.style.display = temData ? "inline-block" : "none";
    }

    if (inputDataIniMov) {
        inputDataIniMov.addEventListener("change", () => {
            if (inputDataFimMov && inputDataFimMov.value && inputDataIniMov.value > inputDataFimMov.value) {
                inputDataFimMov.value = inputDataIniMov.value;
            }
            verificarBotaoLimparPeriodo();
            atualizarTabelaMov(true);
        });
    }

    if (inputDataFimMov) {
        inputDataFimMov.addEventListener("change", () => {
            if (inputDataIniMov && inputDataIniMov.value && inputDataFimMov.value < inputDataIniMov.value) {
                inputDataIniMov.value = inputDataFimMov.value;
            }
            verificarBotaoLimparPeriodo();
            atualizarTabelaMov(true);
        });
    }

    if (btnLimparPeriodoMov) {
        btnLimparPeriodoMov.addEventListener("click", () => {
            if (inputDataIniMov) inputDataIniMov.value = "";
            if (inputDataFimMov) inputDataFimMov.value = "";
            btnLimparPeriodoMov.style.display = "none";
            atualizarTabelaMov(true);
        });
    }

    if (inputBuscaMov) inputBuscaMov.addEventListener("input", () => atualizarTabelaMov(true));
    if (formBuscaMov) formBuscaMov.addEventListener("submit", (e) => { e.preventDefault(); atualizarTabelaMov(true); });


    function atualizarTabelaMov(resetarPagina = false) {
        if (resetarPagina) paginaAtualMov = 1;

        const termo = inputBuscaMov ? inputBuscaMov.value : "";
        const dtIni = inputDataIniMov ? inputDataIniMov.value : "";
        const dtFim = inputDataFimMov ? inputDataFimMov.value : "";

        const tudoAtivo = document.querySelector('[data-cat-mov="Tudo"]')?.classList.contains("ativo");
        const catsSelecionadas = Array.from(botoesCatMov)
            .filter((b) => b.classList.contains("ativo") && b.getAttribute("data-cat-mov") !== "Tudo")
            .map((b) => b.getAttribute("data-cat-mov"));

        const acoesSelecionadas = Array.from(botoesAcaoMov)
            .filter((b) => b.classList.contains("ativo"))
            .map((b) => b.getAttribute("data-acao-mov"));

        const todasLinhas = Array.from(tbodyMov.querySelectorAll("tr"));

        const linhasFiltradas = todasLinhas.filter((linha) => {
            const cat = linha.getAttribute("data-categoria") || "";
            const acao = linha.getAttribute("data-acao") || "";
            const iso = linha.getAttribute("data-iso") || "";

            const bateCat = tudoAtivo || catsSelecionadas.includes(cat);
            const bateAcao = acoesSelecionadas.includes(acao);
            const batePeriodo = (!dtIni || iso >= dtIni) && (!dtFim || iso <= dtFim);

            const titulo = linha.getAttribute("data-titulo") || "";
            const responsavel = linha.children[3]?.textContent || "";
            const bateTexto = correspondeBusca(`${titulo} ${responsavel}`, termo);

            return bateCat && bateAcao && batePeriodo && bateTexto;
        });

        const totalPaginas = Math.max(1, Math.ceil(linhasFiltradas.length / ITENS_POR_PAGINA_MOV));
        if (paginaAtualMov > totalPaginas) paginaAtualMov = totalPaginas;

        const inicio = (paginaAtualMov - 1) * ITENS_POR_PAGINA_MOV;
        const fim = inicio + ITENS_POR_PAGINA_MOV;

        todasLinhas.forEach((l) => (l.style.display = "none"));
        linhasFiltradas.slice(inicio, fim).forEach((l) => (l.style.display = ""));

        vazioMovBox.classList.toggle("ativo", linhasFiltradas.length === 0);

        renderizarControlesPaginacao(
            paginacaoMovContainer,
            linhasFiltradas.length,
            ITENS_POR_PAGINA_MOV,
            paginaAtualMov,
            (novaPag) => {
                paginaAtualMov = novaPag;
                atualizarTabelaMov(false);
            }
        );
    }

    atualizarTabelaMov(true);

    const paramsUrlMov = new URLSearchParams(window.location.search);
    const itemIdUrl = paramsUrlMov.get("item");
    if (itemIdUrl) {
        const linhaAlvo = tbodyMov.querySelector(`tr[data-item-id="${itemIdUrl}"]`);
        if (linhaAlvo) {
            linhaAlvo.click();
            window.history.replaceState({}, "", window.location.pathname);
        }
    }

    atualizarTabelaMov(true);


    const modalMov = document.getElementById("modal-movimentar-item");
    const btnFecharMovModal = document.getElementById("btn-fechar-mov-modal");
    const btnMovMais = document.getElementById("btn-mov-mais");
    const btnMovMenos = document.getElementById("btn-mov-menos");
    const inputQtdAcrescentar = document.getElementById("mov-qtd-acrescentar");
    const btnConfirmarMov = document.getElementById("btn-confirmar-mov");
    const feedbackMov = document.getElementById("mov-feedback-sucesso");

    const inputFiltroHistMov = document.getElementById("input-filtro-hist-mov");
    const tbodyHistItemMov = document.getElementById("lista-historico-item-mov");
    const paginacaoHistItemMovEl = document.getElementById("paginacao-hist-item-mov");
    let registrosHistItemMov = [];
    let paginaAtualHistItemMov = 1;
    const ITENS_POR_PAG_HIST_MOV = 5;

    function renderizarHistoricoItemMov(resetarPagina = false) {
        if (!tbodyHistItemMov) return;
        if (resetarPagina) paginaAtualHistItemMov = 1;

        const termo = inputFiltroHistMov ? inputFiltroHistMov.value : "";
        const filtrados = registrosHistItemMov.filter((reg) => {
            return correspondeBusca(`${reg.dt} ${reg.resp} ${reg.acao} ${reg.qtd}`, termo);
        });

        const totalPaginas = Math.max(1, Math.ceil(filtrados.length / ITENS_POR_PAG_HIST_MOV));
        if (paginaAtualHistItemMov > totalPaginas) paginaAtualHistItemMov = totalPaginas;

        const inicio = (paginaAtualHistItemMov - 1) * ITENS_POR_PAG_HIST_MOV;
        const paginaItens = filtrados.slice(inicio, inicio + ITENS_POR_PAG_HIST_MOV);

        if (paginaItens.length === 0) {
            tbodyHistItemMov.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#888; padding:12px;">Nenhum registro encontrado.</td></tr>`;
        } else {
            tbodyHistItemMov.innerHTML = paginaItens.map((r) => `
                <tr>
                    <td>${r.dt || "-"}</td>
                    <td>${r.resp || "-"}</td>
                    <td>${r.acao || "-"}</td>
                    <td><strong>${r.qtd || "-"}</strong></td>
                </tr>
            `).join("");
        }

        if (!paginacaoHistItemMovEl) return;
        if (filtrados.length <= ITENS_POR_PAG_HIST_MOV) {
            paginacaoHistItemMovEl.style.display = "none";
            paginacaoHistItemMovEl.innerHTML = "";
            return;
        }

        const maxBotoes = window.matchMedia("(max-width: 520px)").matches ? 3 : 5;
        let pagInicio = Math.max(1, paginaAtualHistItemMov - Math.floor(maxBotoes / 2));
        let pagFim = pagInicio + maxBotoes - 1;

        if (pagFim > totalPaginas) {
            pagFim = totalPaginas;
            pagInicio = Math.max(1, pagFim - maxBotoes + 1);
        }

        paginacaoHistItemMovEl.style.display = "flex";
        let botoesHtml = `<button type="button" class="btn-mini-pag" data-hmovpag="${paginaAtualHistItemMov - 1}" ${paginaAtualHistItemMov === 1 ? "disabled" : ""}>&lsaquo;</button>`;
        for (let i = pagInicio; i <= pagFim; i++) {
            botoesHtml += `<button type="button" class="btn-mini-pag ${i === paginaAtualHistItemMov ? "ativo" : ""}" data-hmovpag="${i}">${i}</button>`;
        }
        botoesHtml += `<button type="button" class="btn-mini-pag" data-hmovpag="${paginaAtualHistItemMov + 1}" ${paginaAtualHistItemMov === totalPaginas ? "disabled" : ""}>&rsaquo;</button>`;

        paginacaoHistItemMovEl.innerHTML = `
            <span>${filtrados.length} registros (5 por pág.)</span>
            <div class="mini-pag-botoes">${botoesHtml}</div>
        `;

        paginacaoHistItemMovEl.querySelectorAll(".btn-mini-pag:not(:disabled)").forEach((btn) => {
            btn.addEventListener("click", () => {
                paginaAtualHistItemMov = parseInt(btn.getAttribute("data-hmovpag"), 10);
                renderizarHistoricoItemMov(false);
            });
        });
    }

    if (inputFiltroHistMov) {
        inputFiltroHistMov.addEventListener("input", () => renderizarHistoricoItemMov(true));
    }


    tbodyMov.addEventListener("click", (e) => {
        const linha = e.target.closest(".linha-movimentacao");
        if (!linha || !modalMov) return;

        linhaMovSelecionada = linha;
        const imgSrc = linha.querySelector("img")?.src || "";
        const titulo = linha.getAttribute("data-titulo") || "Item";
        const cat = linha.getAttribute("data-categoria") || "Artigos";
        const estoqueAtual = parseInt(linha.getAttribute("data-estoque-atual"), 10) || 0;
        const rawHist = linha.getAttribute("data-historico") || "";

        document.getElementById("mov-modal-img").src = imgSrc;
        document.getElementById("mov-modal-cat").textContent = cat;
        document.getElementById("mov-modal-titulo").textContent = titulo;
        document.getElementById("mov-modal-estoque").textContent = `${estoqueAtual} un.`;

        const btnAbrirZerar = document.getElementById("btn-excluir-item");
        if (btnAbrirZerar) {
            btnAbrirZerar.disabled = (estoqueAtual <= 0);
            btnAbrirZerar.style.opacity = (estoqueAtual <= 0) ? "0.5" : "1";
            btnAbrirZerar.style.cursor = (estoqueAtual <= 0) ? "not-allowed" : "pointer";
        }

        if (inputFiltroHistMov) inputFiltroHistMov.value = "";
        registrosHistItemMov = rawHist
            ? rawHist.split(";").map((item) => {
                const [dt, resp, acao, qtd] = item.split("|");
                return { dt, resp, acao, qtd };
            })
            : [];
        renderizarHistoricoItemMov(true);

        if (inputQtdAcrescentar) inputQtdAcrescentar.value = 1;
        if (feedbackMov) feedbackMov.style.display = "none";
        modalMov.classList.add("ativo");
    });

    if (btnFecharMovModal && modalMov) {
        btnFecharMovModal.addEventListener("click", () => modalMov.classList.remove("ativo"));
        modalMov.addEventListener("click", (e) => {
            if (e.target === modalMov) modalMov.classList.remove("ativo");
        });
    }

    if (btnMovMais && inputQtdAcrescentar) {
        btnMovMais.addEventListener("click", () => {
            inputQtdAcrescentar.value = (parseInt(inputQtdAcrescentar.value, 10) || 0) + 1;
        });
    }

    if (btnMovMenos && inputQtdAcrescentar) {
        btnMovMenos.addEventListener("click", () => {
            const atual = parseInt(inputQtdAcrescentar.value, 10) || 1;
            if (atual > 1) inputQtdAcrescentar.value = atual - 1;
        });
    }

    if (btnConfirmarMov && inputQtdAcrescentar) {
        btnConfirmarMov.addEventListener("click", async () => {
            if (!linhaMovSelecionada) return;
            const qtdAdd = Math.max(1, parseInt(inputQtdAcrescentar.value, 10) || 1);
            const itemId = linhaMovSelecionada.getAttribute("data-item-id");
            const titulo = linhaMovSelecionada.getAttribute("data-titulo") || "Item";
            const catTabela = linhaMovSelecionada.getAttribute("data-categoria") || "Livros";
            const autorTexto = linhaMovSelecionada.querySelector(".mov-item-info span")?.textContent || "";
            const imgSrcAtual = linhaMovSelecionada.querySelector("img")?.src || "";
            const imgCatAtual = linhaMovSelecionada.querySelector("img")?.getAttribute("data-img-cat") || "Livro";
            const origemMov = document.getElementById("mov-origem")?.value || "Compra";
            const csrfToken = document.querySelector('[name="csrfmiddlewaretoken"]')?.value || "";

            btnConfirmarMov.disabled = true;
            btnConfirmarMov.textContent = "Salvando...";

            try {
                const resposta = await fetch("/movimentacoes/adicionar/", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRFToken": csrfToken
                    },
                    body: JSON.stringify({
                        produto_id: itemId,
                        quantidade: qtdAdd,
                        origem: origemMov
                    })
                });

                const dados = await resposta.json();
                if (!resposta.ok || !dados.sucesso) {
                    throw new Error(dados.erro || "Erro ao atualizar o estoque.");
                }

                const novoEstoque = dados.novo_estoque;
                const novoRegistro = `${dados.dt_hist}|${dados.responsavel}|Adição|${dados.qtd_texto}`;

                tbodyMov.querySelectorAll(`tr[data-item-id="${itemId}"]`).forEach((tr) => {
                    tr.setAttribute("data-estoque-atual", novoEstoque);
                    const histAntigo = tr.getAttribute("data-historico") || "";
                    tr.setAttribute("data-historico", histAntigo ? `${novoRegistro};${histAntigo}` : novoRegistro);
                });

                const historicoCompletoAtual = linhaMovSelecionada.getAttribute("data-historico") || novoRegistro;
                const isoHoje = obterDataLocalISO();
                const dtFormatadaTabela = dados.dt_hist.replace(" ", " às ");

                const novaLinhaTabela = document.createElement("tr");
                novaLinhaTabela.className = "linha-movimentacao";
                novaLinhaTabela.setAttribute("data-item-id", itemId);
                novaLinhaTabela.setAttribute("data-titulo", titulo);
                novaLinhaTabela.setAttribute("data-categoria", catTabela);
                novaLinhaTabela.setAttribute("data-acao", "Adição");
                novaLinhaTabela.setAttribute("data-iso", isoHoje);
                novaLinhaTabela.setAttribute("data-estoque-atual", novoEstoque);
                novaLinhaTabela.setAttribute("data-historico", historicoCompletoAtual);

                novaLinhaTabela.innerHTML = `
                    <td>
                        <div class="mov-item-info">
                            <img src="${imgSrcAtual}" alt="${titulo}" data-img-cat="${imgCatAtual}">
                            <div>
                                <strong>${titulo}</strong>
                                <span>${autorTexto}</span>
                            </div>
                        </div>
                    </td>
                    <td>${catTabela}</td>
                    <td>${dtFormatadaTabela}</td>
                    <td>${dados.responsavel}</td>
                    <td><span class="status baixo">Adição</span></td>
                    <td><strong>${dados.qtd_texto}</strong></td>
                `;

                tbodyMov.prepend(novaLinhaTabela);
                linhaMovSelecionada = novaLinhaTabela;
                atualizarTabelaMov(true);

                const btnAbrirZerar = document.getElementById("btn-excluir-item");
                if (btnAbrirZerar && novoEstoque > 0) {
                    btnAbrirZerar.disabled = false;
                    btnAbrirZerar.style.opacity = "1";
                    btnAbrirZerar.style.cursor = "pointer";
                }

                registrosHistItemMov.unshift({
                    dt: dados.dt_hist,
                    resp: dados.responsavel,
                    acao: "Adição",
                    qtd: dados.qtd_texto
                });
                renderizarHistoricoItemMov(true);

                document.getElementById("mov-modal-estoque").textContent = `${novoEstoque} un.`;
                inputQtdAcrescentar.value = 1;

                if (feedbackMov) {
                    feedbackMov.classList.remove("erro");
                    feedbackMov.textContent = `Adicionamos +${qtdAdd} un. (${origemMov}) ao estoque de "${titulo}"! (Total atual: ${novoEstoque} un.)`;
                    feedbackMov.style.display = "block";
                }

            } catch (erro) {
                mostrarModalAviso(erro.message, "Erro na movimentação", "erro");
            } finally {
                btnConfirmarMov.disabled = false;
                btnConfirmarMov.textContent = "Confirmar Adição ao Acervo";
            }
        });
    }

    // ==========================================
    // 11.1 ZERAR / DAR BAIXA NO ESTOQUE (movimentacoes.html)
    // ==========================================
    const btnExcluirItem = document.getElementById("btn-excluir-item");
    const modalConfirmarExclusao = document.getElementById("modal-confirmar-exclusao");
    const nomeItemExclusao = document.getElementById("nome-item-exclusao");
    const boxSliderExclusao = document.getElementById("box-slider-exclusao");
    const sliderQtd = document.getElementById("slider-qtd-exclusao");
    const valorQtdText = document.getElementById("valor-qtd-exclusao");
    const maxQtdText = document.getElementById("max-qtd-exclusao");
    const btnSelecionarTudo = document.getElementById("btn-selecionar-tudo");
    const btnCancelarExclusao = document.getElementById("btn-cancelar-exclusao");
    const btnConfirmarExclusao = document.getElementById("btn-confirmar-exclusao");
    let estoqueAtualItem = 0;

    function atualizarTextoBotaoExclusao() {
        const qtd = parseInt(sliderQtd.value, 10);
        valorQtdText.textContent = qtd;
        btnConfirmarExclusao.textContent = (qtd >= estoqueAtualItem)
            ? "Zerar estoque"
            : `Baixar ${qtd} un. do estoque`;
    }

    if (btnExcluirItem && modalConfirmarExclusao) {
        btnExcluirItem.addEventListener("click", () => {
            if (!linhaMovSelecionada) return;
            const titulo = linhaMovSelecionada.getAttribute("data-titulo") || "Item";
            estoqueAtualItem = parseInt(linhaMovSelecionada.getAttribute("data-estoque-atual"), 10) || 0;

            if (estoqueAtualItem <= 0) {
                mostrarModalAviso("Este item já está com o estoque zerado (0 un.).", "Estoque Zerado", "aviso");
                return;
            }

            nomeItemExclusao.textContent = `"${titulo}"`;

            if (estoqueAtualItem === 1) {
                boxSliderExclusao.style.display = "none";
                sliderQtd.min = 1;
                sliderQtd.max = 1;
                sliderQtd.value = 1;
            } else {
                boxSliderExclusao.style.display = "flex";
                sliderQtd.min = 1;
                sliderQtd.max = estoqueAtualItem;
                sliderQtd.value = 1;
                maxQtdText.textContent = `de ${estoqueAtualItem} un.`;
            }

            atualizarTextoBotaoExclusao();
            modalConfirmarExclusao.classList.add("ativo");
        });

        sliderQtd.addEventListener("input", atualizarTextoBotaoExclusao);

        if (btnSelecionarTudo) {
            btnSelecionarTudo.addEventListener("click", () => {
                sliderQtd.value = estoqueAtualItem;
                atualizarTextoBotaoExclusao();
            });
        }

        function fecharModalExclusao() {
            modalConfirmarExclusao.classList.remove("ativo");
        }

        if (btnCancelarExclusao) btnCancelarExclusao.addEventListener("click", fecharModalExclusao);
        modalConfirmarExclusao.addEventListener("click", (e) => {
            if (e.target === modalConfirmarExclusao) fecharModalExclusao();
        });

        btnConfirmarExclusao.addEventListener("click", async () => {
            if (!linhaMovSelecionada) return;
            const produtoId = linhaMovSelecionada.getAttribute("data-item-id");
            const titulo = linhaMovSelecionada.getAttribute("data-titulo") || "Item";
            const catTabela = linhaMovSelecionada.getAttribute("data-categoria") || "Livros";
            const autorTexto = linhaMovSelecionada.querySelector(".mov-item-info span")?.textContent || "";
            const imgSrcAtual = linhaMovSelecionada.querySelector("img")?.src || "";
            const imgCatAtual = linhaMovSelecionada.querySelector("img")?.getAttribute("data-img-cat") || "Livro";
            const qtdRemover = parseInt(sliderQtd.value, 10);
            const csrfToken = document.querySelector('[name="csrfmiddlewaretoken"]')?.value || "";

            const historicoStr = linhaMovSelecionada.getAttribute("data-historico") || "";
            const possuiVendas = historicoStr.includes("|Venda|");
            const vaiZerarTudo = (qtdRemover >= estoqueAtualItem);

            if (vaiZerarTudo && !possuiVendas) {
                const confirmou = await mostrarModalConfirmacao(
                    `O item "${titulo}" ainda não possui nenhuma venda registrada. Ao zerar o estoque, ele será excluído definitivamente do acervo. Deseja continuar?`,
                    "Excluir Item do Acervo?"
                );
                if (!confirmou) return;
            }

            btnConfirmarExclusao.disabled = true;
            btnConfirmarExclusao.textContent = "Processando...";

            try {
                const resposta = await fetch(`/acervo/excluir/${produtoId}/`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRFToken": csrfToken
                    },
                    body: JSON.stringify({ quantidade: qtdRemover })
                });

                const dados = await resposta.json();
                if (!resposta.ok || !dados.sucesso) {
                    throw new Error(dados.erro || "Erro ao zerar ou baixar o estoque.");
                }

                fecharModalExclusao();

                if (dados.excluido_completo) {
                    if (modalMov) modalMov.classList.remove("ativo");
                    window.location.reload();
                    return;
                }

                const novoEstoque = dados.novo_estoque ?? 0;
                const zerou = (novoEstoque === 0);
                const qtdTextoMov = zerou ? `-${qtdRemover} un. (Zerado)` : `-${qtdRemover} un. (Baixa)`;
                const agora = new Date();
                const dtHist = `${String(agora.getDate()).padStart(2, "0")}/${String(agora.getMonth() + 1).padStart(2, "0")}/${agora.getFullYear()} ${String(agora.getHours()).padStart(2, "0")}:${String(agora.getMinutes()).padStart(2, "0")}`;
                const respNome = linhaMovSelecionada.children[3]?.textContent.trim() || "Administrador";
                const novoRegistro = `${dtHist}|${respNome}|Exclusão|${qtdTextoMov}`;

                tbodyMov.querySelectorAll(`tr[data-item-id="${produtoId}"]`).forEach((tr) => {
                    tr.setAttribute("data-estoque-atual", novoEstoque);
                    const histAntigo = tr.getAttribute("data-historico") || "";
                    tr.setAttribute("data-historico", histAntigo ? `${novoRegistro};${histAntigo}` : novoRegistro);
                });

                const historicoCompletoAtual = linhaMovSelecionada.getAttribute("data-historico") || novoRegistro;
                const isoHoje = obterDataLocalISO(agora);
                const novaLinhaTabela = document.createElement("tr");
                novaLinhaTabela.className = "linha-movimentacao";
                novaLinhaTabela.setAttribute("data-item-id", produtoId);
                novaLinhaTabela.setAttribute("data-titulo", titulo);
                novaLinhaTabela.setAttribute("data-categoria", catTabela);
                novaLinhaTabela.setAttribute("data-acao", "Exclusão");
                novaLinhaTabela.setAttribute("data-iso", isoHoje);
                novaLinhaTabela.setAttribute("data-estoque-atual", novoEstoque);
                novaLinhaTabela.setAttribute("data-historico", historicoCompletoAtual);

                novaLinhaTabela.innerHTML = `
                    <td>
                        <div class="mov-item-info">
                            <img src="${imgSrcAtual}" alt="${titulo}" data-img-cat="${imgCatAtual}">
                            <div>
                                <strong>${titulo}</strong>
                                <span>${autorTexto}</span>
                            </div>
                        </div>
                    </td>
                    <td>${catTabela}</td>
                    <td>${dtHist.replace(" ", " às ")}</td>
                    <td>${respNome}</td>
                    <td><span class="status esgotado">Exclusão</span></td>
                    <td><strong>${qtdTextoMov}</strong></td>
                `;

                tbodyMov.prepend(novaLinhaTabela);
                linhaMovSelecionada = novaLinhaTabela;
                atualizarTabelaMov(true);

                registrosHistItemMov.unshift({
                    dt: dtHist,
                    resp: respNome,
                    acao: "Exclusão",
                    qtd: qtdTextoMov
                });
                renderizarHistoricoItemMov(true);

                document.getElementById("mov-modal-estoque").textContent = `${novoEstoque} un.`;

                if (zerou) {
                    btnExcluirItem.disabled = true;
                    btnExcluirItem.style.opacity = "0.5";
                    btnExcluirItem.style.cursor = "not-allowed";
                }

                if (feedbackMov) {
                    feedbackMov.classList.add("erro");
                    if (dados.aviso) {
                        feedbackMov.textContent = dados.aviso;
                    } else {
                        feedbackMov.textContent = `Baixamos -${qtdRemover} un. do estoque de "${titulo}"! (Total atual: ${novoEstoque} un.)`;
                    }
                    feedbackMov.style.display = "block";
                }
            } catch (erro) {
                mostrarModalAviso(erro.message, "Erro ao zerar estoque", "erro");
            } finally {
                btnConfirmarExclusao.disabled = false;
                atualizarTextoBotaoExclusao();
            }
        });
    }
}

// ==========================================
// 12. EXIBIR POP-UP AUTOMÁTICO SE HOUVER ERRO DE CADASTRO NO BACK-END
// ==========================================
const elErroCadastro = document.getElementById("erro-backend-cadastro");
if (elErroCadastro) {
    const msgErro = elErroCadastro.getAttribute("data-mensagem");
    if (msgErro) {
        mostrarModalAviso(msgErro, "Não foi possível salvar o item", "erro");
    }
}






document.addEventListener("DOMContentLoaded", () => {
    const modalDetVenda = document.getElementById("modal-detalhes-venda");
    const btnFecharDetVenda = document.getElementById("btn-fechar-det-venda");
    const btnOkDetVenda = document.getElementById("btn-ok-det-venda");
    const tabelaHistVendas = document.getElementById("tabela-historico-vendas");

    function abrirDetalhesVenda(tr) {
        if (!modalDetVenda || !tr) return;

        const dataHora = tr.getAttribute("data-data") || "—";
        const cliente = tr.getAttribute("data-cliente") || "Não informado";
        const pagamento = tr.getAttribute("data-pagamento") || "—";
        const desconto = tr.getAttribute("data-desconto") || "0,00";
        const total = tr.getAttribute("data-total") || "0,00";
        const vendedor = tr.getAttribute("data-vendedor") || "—";
        const itensRaw = tr.getAttribute("data-itens") || "";
        const recebido = tr.getAttribute("data-recebido") || "";
        const troco = tr.getAttribute("data-troco") || "";

        const tituloEl = document.getElementById("det-venda-titulo");
        if (tituloEl) tituloEl.textContent = "Detalhes da Venda";

        const dataEl = document.getElementById("det-venda-data");
        if (dataEl) dataEl.textContent = dataHora;

        let subtotalNum = 0;
        const listaEl = document.getElementById("det-venda-lista-itens");
        if (listaEl) {
            listaEl.innerHTML = "";
            itensRaw.split(";").filter(Boolean).forEach((parte) => {
                const [nomeQtd, valorItem] = parte.split("|");
                const num = parseFloat((valorItem || "0").replace(/\./g, "").replace(",", ".")) || 0;
                subtotalNum += num;

                const linha = document.createElement("div");
                linha.className = "comp-linha";
                linha.innerHTML = `<span>${nomeQtd || ""}</span><strong>R$ ${valorItem || "0,00"}</strong>`;
                listaEl.appendChild(linha);
            });
        }

        const subtotalFormatado = subtotalNum.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        const htmlRecebidoDet = (pagamento === "Dinheiro" && recebido)
            ? `<div><strong>Valor Recebido:</strong> R$ ${recebido}</div>`
            : "";
        const htmlTrocoDet = (pagamento === "Dinheiro" && recebido)
            ? `<div><strong>Troco:</strong> R$ ${troco || "0,00"}</div>`
            : "";

        const resumoEl = document.getElementById("det-venda-resumo");
        if (resumoEl) {
            resumoEl.innerHTML = `
                <div><strong>Cliente:</strong> ${cliente}</div>
                <div><strong>Vendedor:</strong> ${vendedor}</div>
                <div><strong>Forma de Pagamento:</strong> ${pagamento}</div>
                <hr style="border: 0; border-top: 1px dashed #cfd8d3; margin: 6px 0;">
                <div><strong>Valor Total:</strong> R$ ${subtotalFormatado}</div>
                ${htmlRecebidoDet}
                <div><strong>Desconto:</strong> R$ ${desconto}</div>
                ${htmlTrocoDet}
                <hr style="border: 0; border-top: 1px dashed #cfd8d3; margin: 6px 0;">
                <div><strong>Valor Pago:</strong> R$ ${total}</div>
            `;
        }


        modalDetVenda.classList.add("ativo");
    }

    if (tabelaHistVendas) {
        tabelaHistVendas.addEventListener("click", (e) => {
            const tr = e.target.closest("tbody tr");
            if (tr && !tr.classList.contains("linha-vazia-filtro")) {
                abrirDetalhesVenda(tr);
            }
        });
    }

    const listaCardsVendidos = document.getElementById("lista-cards-vendidos");
    if (listaCardsVendidos) {
        listaCardsVendidos.addEventListener("click", (e) => {
            const card = e.target.closest(".card-vendido");
            if (card) {
                document.getElementById("aside-vendidos")?.classList.remove("aberto");
                document.getElementById("overlay")?.classList.remove("ativo");
                abrirDetalhesVenda(card);
            }
        });
    }

    [btnFecharDetVenda, btnOkDetVenda].forEach((btn) => {
        if (btn) btn.addEventListener("click", () => modalDetVenda.classList.remove("ativo"));
    });

    if (modalDetVenda) {
        modalDetVenda.addEventListener("click", (e) => {
            if (e.target === modalDetVenda) modalDetVenda.classList.remove("ativo");
        });
    }
        // =========================================================================
    // MODAL DE MOVIMENTAÇÃO DIRETO NA PÁGINA DO ACERVO
    // =========================================================================
    const btnMovimentarAcervo = document.getElementById("btn-movimentar-item");
    const gridAcervoEl = document.getElementById("grid-acervo");

    if (btnMovimentarAcervo && gridAcervoEl) {
        const modalMovAc = document.getElementById("modal-movimentar-item");
        const modalDetAc = document.getElementById("modal-detalhes");
        const btnFecharMovAc = document.getElementById("btn-fechar-mov-modal");
        const btnMaisAc = document.getElementById("btn-mov-mais");
        const btnMenosAc = document.getElementById("btn-mov-menos");
        const inputQtdAc = document.getElementById("mov-qtd-acrescentar");
        const btnConfirmarAddAc = document.getElementById("btn-confirmar-mov");
        const feedbackMovAc = document.getElementById("mov-feedback-sucesso");
        const inputFiltroHistAc = document.getElementById("input-filtro-hist-mov");
        const tbodyHistAc = document.getElementById("lista-historico-item-mov");
        const pagHistAcEl = document.getElementById("paginacao-hist-item-mov");

        const btnAbrirBaixaAc = document.getElementById("btn-excluir-item");
        const modalBaixaAc = document.getElementById("modal-confirmar-exclusao");
        const nomeItemBaixaAc = document.getElementById("nome-item-exclusao");
        const boxSliderBaixaAc = document.getElementById("box-slider-exclusao");
        const sliderBaixaAc = document.getElementById("slider-qtd-exclusao");
        const valorQtdBaixaAc = document.getElementById("valor-qtd-exclusao");
        const maxQtdBaixaAc = document.getElementById("max-qtd-exclusao");
        const btnTudoBaixaAc = document.getElementById("btn-selecionar-tudo");
        const btnCancelarBaixaAc = document.getElementById("btn-cancelar-exclusao");
        const btnConfirmarBaixaAc = document.getElementById("btn-confirmar-exclusao");

        let cardAtivoMov = null;
        let registrosHistAc = [];
        let pagAtualHistAc = 1;
        let estoqueAtualAc = 0;

        function renderHistAcervoMov(reset = false) {
            if (!tbodyHistAc) return;
            if (reset) pagAtualHistAc = 1;
            const termo = inputFiltroHistAc ? inputFiltroHistAc.value : "";
            const filtrados = registrosHistAc.filter((r) =>
                correspondeBusca(`${r.dt} ${r.resp} ${r.acao} ${r.qtd}`, termo)
            );
            const totalPag = Math.max(1, Math.ceil(filtrados.length / 5));
            if (pagAtualHistAc > totalPag) pagAtualHistAc = totalPag;
            const ini = (pagAtualHistAc - 1) * 5;
            const itensPag = filtrados.slice(ini, ini + 5);

            tbodyHistAc.innerHTML = itensPag.length === 0
                ? `<tr><td colspan="4" style="text-align:center; color:#888; padding:12px;">Nenhum registro encontrado.</td></tr>`
                : itensPag.map((r) => `<tr><td>${r.dt || "-"}</td><td>${r.resp || "-"}</td><td>${r.acao || "-"}</td><td><strong>${r.qtd || "-"}</strong></td></tr>`).join("");

            if (!pagHistAcEl) return;
            if (filtrados.length <= 5) {
                pagHistAcEl.style.display = "none";
                pagHistAcEl.innerHTML = "";
                return;
            }
            pagHistAcEl.style.display = "flex";
            let botoes = `<button type="button" class="btn-mini-pag" data-hapag="${pagAtualHistAc - 1}" ${pagAtualHistAc === 1 ? "disabled" : ""}>&lsaquo;</button>`;
            for (let i = 1; i <= totalPag; i++) {
                botoes += `<button type="button" class="btn-mini-pag ${i === pagAtualHistAc ? "ativo" : ""}" data-hapag="${i}">${i}</button>`;
            }
            botoes += `<button type="button" class="btn-mini-pag" data-hapag="${pagAtualHistAc + 1}" ${pagAtualHistAc === totalPag ? "disabled" : ""}>&rsaquo;</button>`;
            pagHistAcEl.innerHTML = `<span>${filtrados.length} registros (5 por pág.)</span><div class="mini-pag-botoes">${botoes}</div>`;
            pagHistAcEl.querySelectorAll(".btn-mini-pag:not(:disabled)").forEach((b) => {
                b.addEventListener("click", () => {
                    pagAtualHistAc = parseInt(b.getAttribute("data-hapag"), 10);
                    renderHistAcervoMov(false);
                });
            });
        }
        function atualizarBadgeCardAcervo(card, novoEst) {
            const badge = card.querySelector(".status");
            const novaClasse = novoEst === 0 ? "status esgotado" : (novoEst <= 5 ? "status baixo" : "status disponivel");
            if (badge) {
                badge.textContent = `${novoEst} un.`;
                badge.className = novaClasse;
            }
            const totalSaiuNum = parseInt(card.getAttribute("data-total-saiu") || "0", 10) || 0;
            const novoTotalEntrou = novoEst + totalSaiuNum;
            card.setAttribute("data-total-entrou", `${novoTotalEntrou} un.`);

            const detEstoqueEl = document.getElementById("det-estoque");
            if (detEstoqueEl) {
                detEstoqueEl.textContent = `${novoEst} un. restantes`;
                detEstoqueEl.className = novaClasse;
            }
            const detRestanteEl = document.getElementById("det-qtd-restante");
            if (detRestanteEl) detRestanteEl.textContent = `${novoEst} un.`;

            const detEntrouEl = document.getElementById("det-total-entrou");
            if (detEntrouEl) detEntrouEl.textContent = `${novoTotalEntrou} un.`;
        }

        if (inputFiltroHistAc) inputFiltroHistAc.addEventListener("input", () => renderHistAcervoMov(true));

        btnMovimentarAcervo.addEventListener("click", () => {
            const tituloAtual = document.getElementById("det-titulo")?.textContent || "";
            cardAtivoMov = Array.from(gridAcervoEl.querySelectorAll(".card-produto")).find(
                (c) => c.querySelector("h3")?.textContent === tituloAtual
            );
            if (!cardAtivoMov || !modalMovAc) return;

            const est = parseInt(cardAtivoMov.querySelector(".status")?.textContent, 10) || 0;
            document.getElementById("mov-modal-img").src = cardAtivoMov.querySelector("img")?.src || "";
            document.getElementById("mov-modal-cat").textContent = cardAtivoMov.getAttribute("data-categoria") || "Artigo";
            document.getElementById("mov-modal-titulo").textContent = tituloAtual;
            document.getElementById("mov-modal-estoque").textContent = `${est} un.`;

            if (btnAbrirBaixaAc) {
                btnAbrirBaixaAc.disabled = est <= 0;
                btnAbrirBaixaAc.style.opacity = est <= 0 ? "0.5" : "1";
                btnAbrirBaixaAc.style.cursor = est <= 0 ? "not-allowed" : "pointer";
            }

            if (inputFiltroHistAc) inputFiltroHistAc.value = "";
            const rawHist = cardAtivoMov.getAttribute("data-historico") || "";
            registrosHistAc = rawHist
                ? rawHist.split(";").map((item) => {
                    const [dt, resp, acao, qtd] = item.split("|");
                    return { dt, resp, acao, qtd };
                })
                : [];
            renderHistAcervoMov(true);

            if (inputQtdAc) inputQtdAc.value = 1;
            if (feedbackMovAc) feedbackMovAc.style.display = "none";
            modalMovAc.style.zIndex = "1250";
            modalMovAc.classList.add("ativo");
        });

        if (btnFecharMovAc && modalMovAc) {
            btnFecharMovAc.addEventListener("click", () => modalMovAc.classList.remove("ativo"));
            modalMovAc.addEventListener("click", (e) => { if (e.target === modalMovAc) modalMovAc.classList.remove("ativo"); });
        }
        if (btnMaisAc && inputQtdAc) btnMaisAc.addEventListener("click", () => { inputQtdAc.value = (parseInt(inputQtdAc.value, 10) || 0) + 1; });
        if (btnMenosAc && inputQtdAc) btnMenosAc.addEventListener("click", () => { const v = parseInt(inputQtdAc.value, 10) || 1; if (v > 1) inputQtdAc.value = v - 1; });
        if (btnConfirmarAddAc && inputQtdAc) {
            btnConfirmarAddAc.addEventListener("click", async () => {
                if (!cardAtivoMov) return;
                const qtdAdd = Math.max(1, parseInt(inputQtdAc.value, 10) || 1);
                const itemId = cardAtivoMov.getAttribute("data-id");
                const titulo = cardAtivoMov.querySelector("h3")?.textContent || "Item";
                const origemMov = document.getElementById("mov-origem")?.value || "Compra";
                const csrfToken = document.querySelector('[name="csrfmiddlewaretoken"]')?.value || "";

                btnConfirmarAddAc.disabled = true;
                btnConfirmarAddAc.textContent = "Salvando...";
                try {
                    const resp = await fetch("/movimentacoes/adicionar/", {
                        method: "POST",
                        headers: { "Content-Type": "application/json", "X-CSRFToken": csrfToken },
                        body: JSON.stringify({ produto_id: itemId, quantidade: qtdAdd, origem: origemMov })
                    });
                    const dados = await resp.json();
                    if (!resp.ok || !dados.sucesso) throw new Error(dados.erro || "Erro ao atualizar estoque.");

                    atualizarBadgeCardAcervo(cardAtivoMov, dados.novo_estoque);
                    const novoReg = `${dados.dt_hist}|${dados.responsavel}|Adição|${dados.qtd_texto}`;
                    const histAntigo = cardAtivoMov.getAttribute("data-historico") || "";
                    cardAtivoMov.setAttribute("data-historico", histAntigo ? `${novoReg};${histAntigo}` : novoReg);

                    registrosHistAc.unshift({ dt: dados.dt_hist, resp: dados.responsavel, acao: "Adição", qtd: dados.qtd_texto });
                    renderHistAcervoMov(true);

                    document.getElementById("mov-modal-estoque").textContent = `${dados.novo_estoque} un.`;
                    inputQtdAc.value = 1;
                    if (btnAbrirBaixaAc && dados.novo_estoque > 0) {
                        btnAbrirBaixaAc.disabled = false;
                        btnAbrirBaixaAc.style.opacity = "1";
                        btnAbrirBaixaAc.style.cursor = "pointer";
                    }
                    if (feedbackMovAc) {
                        feedbackMovAc.classList.remove("erro");
                        feedbackMovAc.textContent = `Adicionamos +${qtdAdd} un. (${origemMov}) ao estoque de "${titulo}"! (Total atual: ${dados.novo_estoque} un.)`;
                        feedbackMovAc.style.display = "block";
                    }
                } catch (erro) {
                    mostrarModalAviso(erro.message, "Erro na movimentação", "erro");
                } finally {
                    btnConfirmarAddAc.disabled = false;
                    btnConfirmarAddAc.textContent = "Confirmar Adição ao Acervo";
                }
            });
        }
        function atualizarBtnBaixaAc() {
            const q = parseInt(sliderBaixaAc.value, 10);
            valorQtdBaixaAc.textContent = q;
            btnConfirmarBaixaAc.textContent = q >= estoqueAtualAc ? "Zerar estoque" : `Baixar ${q} un. do estoque`;
        }

        if (btnAbrirBaixaAc && modalBaixaAc) {
            btnAbrirBaixaAc.addEventListener("click", () => {
                if (!cardAtivoMov) return;
                const titulo = cardAtivoMov.querySelector("h3")?.textContent || "Item";
                estoqueAtualAc = parseInt(cardAtivoMov.querySelector(".status")?.textContent, 10) || 0;
                if (estoqueAtualAc <= 0) {
                    mostrarModalAviso("Este item já está com o estoque zerado (0 un.).", "Estoque Zerado", "aviso");
                    return;
                }
                nomeItemBaixaAc.textContent = `"${titulo}"`;
                boxSliderBaixaAc.style.display = estoqueAtualAc === 1 ? "none" : "flex";
                sliderBaixaAc.min = 1;
                sliderBaixaAc.max = estoqueAtualAc;
                sliderBaixaAc.value = 1;
                maxQtdBaixaAc.textContent = `de ${estoqueAtualAc} un.`;
                atualizarBtnBaixaAc();
                modalBaixaAc.classList.add("ativo");
            });

            sliderBaixaAc.addEventListener("input", atualizarBtnBaixaAc);
            if (btnTudoBaixaAc) btnTudoBaixaAc.addEventListener("click", () => { sliderBaixaAc.value = estoqueAtualAc; atualizarBtnBaixaAc(); });
            if (btnCancelarBaixaAc) btnCancelarBaixaAc.addEventListener("click", () => modalBaixaAc.classList.remove("ativo"));
            modalBaixaAc.addEventListener("click", (e) => { if (e.target === modalBaixaAc) modalBaixaAc.classList.remove("ativo"); });

            btnConfirmarBaixaAc.addEventListener("click", async () => {
                if (!cardAtivoMov) return;
                const produtoId = cardAtivoMov.getAttribute("data-id");
                const titulo = cardAtivoMov.querySelector("h3")?.textContent || "Item";
                const qtdRemover = parseInt(sliderBaixaAc.value, 10);
                const csrfToken = document.querySelector('[name="csrfmiddlewaretoken"]')?.value || "";
                const histStr = cardAtivoMov.getAttribute("data-historico") || "";
                const possuiVendas = histStr.includes("|Venda|");

                if (qtdRemover >= estoqueAtualAc && !possuiVendas) {
                    const ok = await mostrarModalConfirmacao(
                        `O item "${titulo}" ainda não possui nenhuma venda registrada. Ao zerar o estoque, ele será excluído definitivamente do acervo. Deseja continuar?`,
                        "Excluir Item do Acervo?"
                    );
                    if (!ok) return;
                }

                btnConfirmarBaixaAc.disabled = true;
                btnConfirmarBaixaAc.textContent = "Processando...";
                try {
                    const resp = await fetch(`/acervo/excluir/${produtoId}/`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json", "X-CSRFToken": csrfToken },
                        body: JSON.stringify({ quantidade: qtdRemover })
                    });
                    const dados = await resp.json();
                    if (!resp.ok || !dados.sucesso) throw new Error(dados.erro || "Erro ao baixar estoque.");

                    modalBaixaAc.classList.remove("ativo");
                    if (dados.excluido_completo) {
                        if (modalMovAc) modalMovAc.classList.remove("ativo");
                        window.location.reload();
                        return;
                    }

                    const novoEst = dados.novo_estoque ?? 0;
                    atualizarBadgeCardAcervo(cardAtivoMov, novoEst);
                    const zerou = novoEst === 0;
                    const qtdTexto = zerou ? `-${qtdRemover} un. (Zerado)` : `-${qtdRemover} un. (Baixa)`;
                    const agora = new Date();
                    const dtHist = `${String(agora.getDate()).padStart(2, "0")}/${String(agora.getMonth() + 1).padStart(2, "0")}/${agora.getFullYear()} ${String(agora.getHours()).padStart(2, "0")}:${String(agora.getMinutes()).padStart(2, "0")}`;
                    const respNome = cardAtivoMov.getAttribute("data-editado-por") || "Usuário";
                    const novoReg = `${dtHist}|${respNome}|Exclusão|${qtdTexto}`;
                    const histAntigo = cardAtivoMov.getAttribute("data-historico") || "";
                    cardAtivoMov.setAttribute("data-historico", histAntigo ? `${novoReg};${histAntigo}` : novoReg);

                    registrosHistAc.unshift({ dt: dtHist, resp: respNome, acao: "Exclusão", qtd: qtdTexto });
                    renderHistAcervoMov(true);

                    document.getElementById("mov-modal-estoque").textContent = `${novoEst} un.`;
                    if (zerou) {
                        btnAbrirBaixaAc.disabled = true;
                        btnAbrirBaixaAc.style.opacity = "0.5";
                        btnAbrirBaixaAc.style.cursor = "not-allowed";
                    }
                    if (feedbackMovAc) {
                        feedbackMovAc.classList.add("erro");
                        feedbackMovAc.textContent = dados.aviso || `Baixamos -${qtdRemover} un. do estoque de "${titulo}"! (Total atual: ${novoEst} un.)`;
                        feedbackMovAc.style.display = "block";
                    }
                } catch (erro) {
                    mostrarModalAviso(erro.message, "Erro ao zerar estoque", "erro");
                } finally {
                    btnConfirmarBaixaAc.disabled = false;
                    atualizarBtnBaixaAc();
                }
            });
        }
    }

});


// ==========================================
// 13. BANNER CENTRALIZADO DE CARREGAMENTO LENTO
// ==========================================
function iniciarMonitorCarregamento() {
    if (!document.body || document.querySelector(".banner-carregando-topo")) return;

    const backdrop = document.createElement("div");
    backdrop.className = "backdrop-carregando-pagina";

    const banner = document.createElement("div");
    banner.className = "banner-carregando-topo";
    banner.innerHTML = `
        <div class="banner-carregando-conteudo">
            <div class="spinner-dourado"></div>
            <span>Carregando informações, aguarde...</span>
        </div>
        <div class="banner-barra-trilha">
            <div class="banner-barra-dourada"></div>
        </div>
    `;

    document.body.appendChild(backdrop);
    document.body.appendChild(banner);
    const barraInterna = banner.querySelector(".banner-barra-dourada");

    let timerAtraso = null;
    let requisicoesAtivas = 0;

    function iniciarEspera() {
        requisicoesAtivas++;
        if (timerAtraso) return;
        timerAtraso = setTimeout(() => {
            backdrop.classList.add("ativo");
            banner.classList.add("ativo");
        }, 400);
    }

    function finalizarEspera() {
        requisicoesAtivas = Math.max(0, requisicoesAtivas - 1);
        if (requisicoesAtivas > 0) return;

        clearTimeout(timerAtraso);
        timerAtraso = null;
        if (barraInterna) barraInterna.style.width = "100%";
        setTimeout(() => {
            backdrop.classList.remove("ativo");
            banner.classList.remove("ativo");
            if (barraInterna) barraInterna.style.removeProperty("width");
        }, 200);
    }

    // 1. Intercepta requisições fetch (Vendas PDV e Movimentações)
    const fetchOriginal = window.fetch;
    window.fetch = async function (...args) {
        iniciarEspera();
        try {
            return await fetchOriginal.apply(this, args);
        } finally {
            finalizarEspera();
        }
    };

    // 2. Intercepta envio de formulários (Login, Cadastro/Edição de Artigo)
    document.addEventListener("submit", (e) => {
        if (e.defaultPrevented) return;
        const btnSubmit = e.target.querySelector('button[type="submit"]');
        if (btnSubmit) {
            btnSubmit.disabled = true;
            btnSubmit.dataset.textoOriginal = btnSubmit.textContent;
            btnSubmit.textContent = "Salvando...";
        }
        iniciarEspera();
    });

    // 3. Intercepta cliques em links de navegação do sistema
    document.addEventListener("click", (e) => {
        const link = e.target.closest("a[href]");
        if (!link) return;
        const href = link.getAttribute("href");
        if (href && !href.startsWith("#") && !href.startsWith("javascript:") && link.target !== "_blank") {
            iniciarEspera();
        }
    });

    // Limpa caso o usuário volte pelo botão "Voltar" do navegador
    window.addEventListener("pageshow", () => {
        requisicoesAtivas = 0;
        finalizarEspera();
    });
}

if (document.body) {
    iniciarMonitorCarregamento();
} else {
    document.addEventListener("DOMContentLoaded", iniciarMonitorCarregamento);
}

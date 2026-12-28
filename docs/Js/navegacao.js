// Este arquivo é carregado com "defer". Quando ele roda, os elementos
// do HTML já existem e podemos encontrá-los pelos respectivos IDs.
const menu = document.getElementById("menu");
const controle = document.getElementById("abrir-menu");
const cabecalho = document.getElementById("cabecalho");

// 1. ESCOLHER O DESTINO DE CADA LINK
// data-secao="projetos" no HTML aparece aqui como link.dataset.secao.
// Se a seção existir, trocamos o destino externo por uma âncora local.
// Isso funciona também para seções que você adicionar no futuro ao HTML.
for (const link of document.querySelectorAll("[data-secao]")) {
    const id = link.dataset.secao;

    if (document.getElementById(id)) {
        link.setAttribute("href", "#" + id);
    } else if (id === "projetos") {
        link.title = "Ver repositórios no GitHub";
    } else if (link.getAttribute("href").endsWith(".pdf") ||
               link.getAttribute("href").includes(".pdf#")) {
        // Quem usa um leitor de tela também é avisado de que vai abrir o PDF.
        link.title = "Abrir currículo em PDF";
        link.setAttribute("aria-label", link.textContent.trim() + " no currículo em PDF");
    }
}

// 2. CONTROLAR O MENU
// matchMedia acompanha a largura da janela, inclusive ao girar um celular.
// Mantenha o limite igual ao definido em Css/cabecalho.css.
const telaPequena = window.matchMedia("(max-width: 1000px)");

function mostrarMenu(aberto) {
    // Em telas grandes os links ficam sempre visíveis. Em telas pequenas,
    // hidden retira do teclado os links que estão escondidos.
    menu.hidden = telaPequena.matches && !aberto;
    controle.setAttribute("aria-expanded", String(aberto));
}

function ajustarLargura() {
    // O botão Menu só é necessário em telas pequenas.
    controle.hidden = !telaPequena.matches;
    mostrarMenu(false);
}

ajustarLargura();
telaPequena.addEventListener("change", ajustarLargura);

// Se o menu estava escondido, menu.hidden é verdadeiro. Passar esse
// valor para mostrarMenu abre o menu. No clique seguinte ocorre o inverso.
controle.addEventListener("click", () => mostrarMenu(menu.hidden));

// 3. FECHAR O MENU
// Fechar depois de escolher um destino evita cobrir o título da seção.
menu.addEventListener("click", (evento) => {
    if (evento.target.closest("a")) mostrarMenu(false);
});

// Clicar fora do cabeçalho ou sair dele com Tab também recolhe a lista.
function fecharSeSaiu(evento) {
    if (!cabecalho.contains(evento.target)) mostrarMenu(false);
}
document.addEventListener("click", fecharSeSaiu);
document.addEventListener("focusin", fecharSeSaiu);

// Escape fecha a lista e devolve o foco ao botão que a abriu.
document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && telaPequena.matches && !menu.hidden) {
        mostrarMenu(false);
        controle.focus();
    }
});

// 4. MARCAR A SEÇÃO EM LEITURA. A cada quadro consultamos as posições
// apenas se houve rolagem ou mudança de tamanho. A última seção também
// é selecionada no fim da página, mesmo quando o rodapé é baixo.
{
    const destinos = [...menu.querySelectorAll("a[data-secao]")].map(link => ({
        link, bloco: document.getElementById(link.dataset.secao)
    })).filter(item => item.bloco);
    let pendente = false;
    function marcar() {
        pendente = false;
        const limite = cabecalho.offsetHeight + 85;
        const fim = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
        let atual;
        for (const item of destinos) {
            if (fim || item.bloco.getBoundingClientRect().top <= limite) atual = item;
        }
        for (const item of destinos) {
            if (item === atual) item.link.setAttribute("aria-current", "location");
            else item.link.removeAttribute("aria-current");
        }
    }
    function agendar() {
        if (pendente) return;
        pendente = true;
        requestAnimationFrame(marcar);
    }
    window.addEventListener("scroll", agendar, {passive: true});
    window.addEventListener("resize", agendar);
    window.addEventListener("load", agendar);
    agendar();
}

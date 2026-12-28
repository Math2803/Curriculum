// Dados públicos preparados pelo painel. Guarde a cópia editável fora do site.
{
    const projetos = window.portfolio.projetos;

    // 2. FERRAMENTA PARA CRIAR ELEMENTOS. O texto é inserido como texto comum.
    // Isso permite escrever acentos e sinais como < ou > sem formar código HTML.
    function criar(tipo, classe, texto = "") {
        const elemento = document.createElement(tipo);
        elemento.className = classe;
        elemento.textContent = texto;
        return elemento;
    }

    // A página de cada projeto é gerada na exportação.
    function criarAcao(projeto) {
        const link = criar("a", "acao-projeto", "Explorar projeto →");
        link.href = projeto.link;
        link.setAttribute("aria-label", "Explorar projeto " + projeto.titulo);
        return link;
    }

    // 4. MONTAGEM. Criamos os cartões uma única vez quando a página carrega.
    const container = document.getElementById("Cartoes_s2");
    if (!projetos.length) document.getElementById("sessao2").hidden = true;
    if (projetos.length % 2) container.classList.add("destaque");
    for (const projeto of projetos) {
        const cartao = criar("article", "card-projeto");
        const imagem = criar("img", "capa-projeto");
        imagem.alt = ""; // O título logo abaixo já identifica o projeto.
        imagem.loading = "lazy"; // Aguarda o cartão se aproximar da área visível.
        imagem.src = projeto.capa;

        const conteudo = criar("div", "card-conteudo");
        const etiquetas = criar("ul", "tecnologias");
        for (const tecnologia of projeto.tecnologias) {
            etiquetas.append(criar("li", "etiqueta", tecnologia));
        }
        // A ordem destes itens define a leitura do cartão de cima para baixo.
        conteudo.append(
            criar("p", "categoria-projeto", projeto.categoria),
            criar("h3", "titulo-projeto", projeto.titulo),
            criar("p", "descricao-projeto", projeto.descricao),
            etiquetas,
            criarAcao(projeto)
        );
        // As capas são ilustrativas. Esta legenda evita confundi-las com resultados reais.
        const capa = criar("figure", "quadro-capa");
        capa.append(imagem, criar("figcaption", "legenda-capa", projeto.legenda));
        cartao.append(capa, conteudo);
        container.append(cartao);
    }
}

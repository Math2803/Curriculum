// Dados públicos preparados pelo painel. Guarde a cópia editável fora do site.
{
    const experiencias = window.portfolio.experiencias;

    // 2. LIGAÇÃO COM O HTML. Os nomes entre aspas precisam ser iguais aos IDs
    // da seção 3. A lista começa no índice zero. O último índice é o total menos um.
    const linha = document.getElementById("Timeline_s3");
    const cartao = document.getElementById("Experiencia_s3");
    const anterior = document.getElementById("Anterior_s3");
    const proximo = document.getElementById("Proximo_s3");
    const contador = document.getElementById("Contador_s3");
    const ultimo = experiencias.length - 1;
    let atual = ultimo;

    // Cria uma caixa, um título ou um parágrafo. Usamos textContent para que
    // o navegador trate as descrições cadastradas como texto simples.
    function criar(tipo, classe, texto = "") {
        const elemento = document.createElement(tipo);
        elemento.className = classe;
        elemento.textContent = texto;
        return elemento;
    }

    // 3. DATAS. Cada botão é criado somente uma vez. Assim quem usa Tab
    // não perde a posição do teclado quando seleciona outra experiência.
    const pontos = experiencias.map((item, indice) => {
        const ponto = criar("button", "ponto-s3");
        ponto.type = "button";
        ponto.setAttribute("aria-label", item.empresa + ", " + item.periodo);
        ponto.setAttribute("aria-controls", "Experiencia_s3");
        ponto.append(
            criar("span", "circulo-s3"),
            criar("span", "data-s3", item.periodo),
            criar("span", "sigla-s3", item.sigla)
        );
        ponto.addEventListener("click", () => mostrar(indice));
        linha.append(ponto);
        return ponto;
    });

    // 4. CARTÃO. Toda forma de navegação chama a mesma função para manter
    // o destaque, o cartão, o contador e as setas sincronizados.
    function mostrar(indice) {
        if (indice < 0 || indice > ultimo) return;
        atual = indice;
        const item = experiencias[atual];

        // Somente o ponto da experiência selecionada recebe aria-current.
        // O CSS usa esse mesmo atributo para desenhar o círculo verde.
        pontos.forEach((ponto, posicao) => {
            if (posicao === atual) ponto.setAttribute("aria-current", "step");
            else ponto.removeAttribute("aria-current");
        });

        const topo = criar("div", "cabecalho-experiencia");
        const dados = criar("div", "dados-s3");
        dados.append(
            criar("h3", "cargo-s3", item.cargo),
            criar("p", "empresa-s3", item.empresa),
            criar("p", "periodo-s3", item.periodo)
        );
        // Uma previsão fica em linha própria para não parecer uma data já cumprida.
        if (item.previsao) {
            dados.append(criar("p", "periodo-s3", "Término previsto para " + item.previsao.toLowerCase() + "."));
        }
        topo.append(criar("div", "logo-empresa-s3", item.sigla), dados);

        // replaceChildren apaga o conteúdo do emprego anterior sem remover
        // o próprio cartão. Isso evita acumular textos a cada clique.
        cartao.replaceChildren(topo, criar("p", "descricao-s3", item.descricao));
        if (item.resultado) cartao.append(criar("p", "resultado-s3", item.resultado));
        const etiquetas = criar("div", "competencias-s3");
        for (const nome of item.competencias) etiquetas.append(criar("span", "habilidade-s3", nome));
        cartao.append(criar("h4", "subtitulo-s3", "Competências desenvolvidas"), etiquetas);

        contador.textContent = `Experiência ${atual + 1} de ${experiencias.length} · ${item.empresa}`;
        anterior.disabled = atual === 0;
        proximo.disabled = atual === ultimo;
    }

    // 5. INÍCIO. As setas percorrem a lista até o limite de cada lado.
    // Se apagar todos os registros durante uma edição, nenhum cartão vazio aparece.
    anterior.addEventListener("click", () => mostrar(atual - 1));
    proximo.addEventListener("click", () => mostrar(atual + 1));
    if (experiencias.length) {
        linha.parentElement.hidden = experiencias.length < 2;
        cartao.hidden = false;
        mostrar(ultimo);
    }
}

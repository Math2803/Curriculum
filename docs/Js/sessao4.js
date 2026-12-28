// Dados públicos preparados pelo painel. Guarde a cópia editável fora do site.
(() => {
    const COMPETENCIAS = window.portfolio.competencias;

    /* 2. ÍCONES SVG
       Cada string contém coordenadas de traços em uma área de 24 x 24.
       O CSS define cor e espessura. O mesmo ícone aparece no cartão e painel.
       Para reaproveitar um ícone, basta usar sua chave no campo icone. */
    const ICONES = {
        dados: ['M3 3v18h18', 'M7 17v-5m5 5V8m5 9V5', 'm7 8 5-4 5 1'],
        automacao: ['M3 21V10l6 4V8l6 4V3h4l2 18H3Z', 'M7 18h1m4 0h1m4 0h1'],
        codigo: ['m8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16'],
        fluxo: ['M9 2H3v6h6zM21 9h-6v6h6zM9 16H3v6h6z', 'M6 8v3a1 1 0 0 0 1 1h8M6 16v-4'],
        engenharia: ['M3 17a9 9 0 1 1 18 0', 'm12 15 5-6', 'M3 17h18M6 9l2 2m4-5v2'],
        ia: ['M9 3a3 3 0 0 0-3 3v1a4 4 0 0 0-2 7 4 4 0 0 0 3 6h2a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3Z', 'M15 3a3 3 0 0 1 3 3v1a4 4 0 0 1 2 7 4 4 0 0 1-3 6h-2a3 3 0 0 1-3-3', 'M6 7c0 2 1 3 3 3m-2 5h2m9-8c0 2-1 3-3 3m2 5h-2'],
        robotica: ['M4 21h16M7 21v-3l5-6m0 0 6-4m-6 4-4-7 4-2 6 5m0 0 2 3-2 3m2-3 2 1', 'M7 18h7v3'],
        gestao: ['M9 4H5v18h14V4h-4', 'M9 2h6v5H9z', 'm8 12 1 1 2-2m2 1h3m-8 5 1 1 2-2m2 1h3'],
        seta: ['M5 12h14m-6-6 6 6-6 6'],
        pasta: ['M3 7V5h7l2 3h9v12H3V7Z']
    };

    /* 3. MOTOR DE RENDERIZAÇÃO
       A interface é criada com DOM e textContent, sem montar HTML a partir
       das descrições. Isso preserva acentos e caracteres especiais com segurança. */
    const layout = document.getElementById('Layout_s4');
    const cartoes = document.getElementById('Cartoes_s4');
    const detalhes = document.getElementById('Detalhes_s4');
    const status = document.getElementById('Status_s4');
    if (!layout || !cartoes || !detalhes || !status || !COMPETENCIAS.length) return;

    const criar = (tag, classe, texto) => {
        const elemento = document.createElement(tag);
        if (classe) elemento.className = classe;
        if (texto !== undefined) elemento.textContent = texto;
        return elemento;
    };

    function criarIcone(chave, classe = 's4-icone') {
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('class', classe);
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        (ICONES[chave] || ICONES.engenharia).forEach(d => {
            const path = document.createElementNS(ns, 'path');
            path.setAttribute('d', d);
            svg.append(path);
        });
        return svg;
    }

    // Somente links locais/relativos ou HTTP(S) são aceitos nos projetos.
    // Se o campo link estiver vazio ou inválido, exibe o projeto sem link.
    function linkSeguro(link) {
        if (typeof link !== 'string' || !link.trim()) return false;
        try {
            const url = new URL(link, document.baseURI);
            return ['http:', 'https:'].includes(url.protocol) ||
                (location.protocol === 'file:' && url.protocol === 'file:');
        } catch { return false; }
    }

    const botoes = [];
    let indiceAtivo = -1;

    // Atualiza o conteúdo do painel sem reconstruir a grade de categorias.
    function selecionar(indice, anunciar = true) {
        if (indice === indiceAtivo || !COMPETENCIAS[indice]) return;
        indiceAtivo = indice;
        const area = COMPETENCIAS[indice];
        botoes.forEach((botao, i) => botao.setAttribute('aria-pressed', String(i === indice)));

        const conteudo = criar('div', 's4-conteudo');
        const cabecalho = criar('div', 's4-painel-cabecalho');
        const simbolo = criar('span', 's4-painel-icone');
        simbolo.append(criarIcone(area.icone));
        const textos = criar('div');
        textos.append(criar('p', 's4-rotulo', 'Área de conhecimento'));
        const titulo = criar('h3', 's4-painel-titulo', area.titulo);
        titulo.id = 'Nome_s4';
        textos.append(titulo);
        cabecalho.append(simbolo, textos);
        conteudo.append(cabecalho, criar('p', 's4-descricao', area.descricao));
        conteudo.append(criar('h4', 's4-subtitulo', 'Conhecimentos e aplicações'));

        const lista = criar('ul', 's4-conhecimentos');
        area.conhecimentos.forEach(item => {
            const li = criar('li');
            li.append(criar('strong', 's4-conhecimento-nome', item.nome),
                      criar('p', 's4-conhecimento-texto', item.descricao));
            lista.append(li);
        });
        conteudo.append(lista);

        // A área de projetos só aparece quando houver projetos cadastrados.
        if (area.projetos?.length) {
            const projetos = criar('div', 's4-projetos');
            projetos.append(criar('h4', 's4-subtitulo', 'Projetos relacionados'));
            area.projetos.forEach(projeto => {
                const clicavel = linkSeguro(projeto.link);
                const item = criar(clicavel ? 'a' : 'div', 's4-projeto');
                if (clicavel) item.setAttribute('href', projeto.link);
                const figura = criar('span', 's4-projeto-icone');
                figura.append(criarIcone('pasta'));
                const texto = criar('div', 's4-projeto-texto');
                texto.append(criar('strong', null, projeto.nome));
                if (projeto.descricao) texto.append(criar('p', null, projeto.descricao));
                if (clicavel) texto.append(criar('span', 's4-projeto-link', projeto.textoLink || 'Conhecer projeto'));
                item.append(figura, texto);
                if (clicavel) item.append(criarIcone('seta', 's4-seta'));
                projetos.append(item);
            });
            conteudo.append(projetos);
        }

        // Em telas estreitas, facilita retornar à grade depois de ler o painel.
        const voltar = criar('button', 's4-voltar', 'Voltar às categorias ↑');
        voltar.type = 'button';
        voltar.addEventListener('click', () => botoes[indiceAtivo].focus());
        conteudo.append(voltar);
        detalhes.replaceChildren(conteudo);
        if (anunciar) status.textContent = `Competência selecionada: ${area.titulo}.`;
    }

    // Cria um botão para cada objeto de COMPETENCIAS; botões nativos
    // funcionam por clique, toque, Enter e Espaço, sem lógica adicional.
    COMPETENCIAS.forEach((area, indice) => {
        const botao = criar('button', 's4-cartao');
        botao.type = 'button';
        botao.dataset.competencia = area.id;
        botao.setAttribute('aria-controls', 'Detalhes_s4');
        botao.setAttribute('aria-pressed', 'false');
        const topo = criar('span', 's4-cartao-topo');
        const figura = criar('span', 's4-cartao-icone');
        figura.append(criarIcone(area.icone));
        topo.append(figura, criarIcone('seta', 's4-seta'));
        const titulo = criar('span', 's4-cartao-titulo', area.titulo);
        const resumo = criar('span', 's4-cartao-resumo', area.resumo.join(' · '));
        botao.append(topo, titulo, resumo);
        botao.addEventListener('click', () => {
            selecionar(indice);
            // No celular o painel fica abaixo da grade: leva o visitante até ele.
            // O foco também muda para o painel, mantendo a navegação por teclado coerente.
            if (matchMedia('(max-width: 760px)').matches) {
                detalhes.focus({ preventScroll: true });
                detalhes.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
            }
        });
        botoes.push(botao);
        cartoes.append(botao);
    });

    // A primeira categoria é exibida ao abrir a página; sem anúncio desnecessário.
    selecionar(0, false);
    layout.hidden = false;
})();

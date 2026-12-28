// Dados públicos preparados pelo painel. Guarde a cópia editável fora do site.
(() => {
    const FORMACOES = window.portfolio.formacoes;

    /* 2. PESQUISA / TCC
       IMPORTANTE: linkPublico é o endereço permanente do registro do TCC,
       não o da área de submissão. Quando a UFU disponibilizá-lo, cole-o aqui.
       Enquanto vazio, o visitante pode conhecer a demonstração local.
       Defina PESQUISA = null caso queira ocultar todo o destaque. */
    const PESQUISA = window.portfolio.pesquisa;

    /* 3. CURSOS E CERTIFICAÇÕES (opcionais)
       A área fica inteiramente oculta enquanto a lista estiver vazia.
       Acrescente registros como o exemplo, usando apenas dados reais:
       { nome: 'Nome do curso', instituicao: 'Instituição', ano: '2027', link: '' }
       link é opcional: use o endereço público de validação do certificado. */
    const CERTIFICACOES = [];

    /* 4. FUNÇÕES AUXILIARES
       textContent insere texto sem interpretá-lo como HTML. Assim, os campos
       do cadastro não precisam de marcação HTML e podem conter acentos. */
    function elemento(tag, classe, texto) {
        const no = document.createElement(tag);
        if (classe) no.className = classe;
        if (texto) no.textContent = texto;
        return no;
    }

    // Restringe os links externos a HTTP(S) e abre em outra aba com segurança.
    function linkExterno(url, texto) {
        try {
            const destino = new URL(url);
            if (!['https:', 'http:'].includes(destino.protocol)) return null;
            const link = elemento('a', 's5-link', texto);
            link.href = destino.href;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.setAttribute('aria-label', `${texto} (abre em nova aba)`);
            const seta = elemento('span', 's5-seta', '↗');
            seta.setAttribute('aria-hidden', 'true');
            link.append(seta);
            return link;
        } catch { return null; }
    }

    /* 5. FORMAÇÕES — cada registro vira uma linha editorial, não um card.
       O monograma funciona como fallback se a imagem não existir. */
    function renderizarFormacoes(destino) {
        const lista = elemento('ul', 's5-formacoes');
        FORMACOES.forEach(formacao => {
            const linha = elemento('li', 's5-formacao s5-revelar');
            const marca = elemento('div', 's5-marca');
            marca.setAttribute('aria-hidden', 'true');
            const sigla = elemento('span', 's5-sigla', formacao.sigla);
            marca.append(sigla);
            if (formacao.logo) {
                const imagem = elemento('img', 's5-logo');
                imagem.alt = '';
                imagem.loading = 'lazy';
                imagem.addEventListener('load', () => { sigla.hidden = true; });
                imagem.addEventListener('error', () => { imagem.remove(); sigla.hidden = false; });
                imagem.src = formacao.logo;
                marca.append(imagem);
            }
            const dados = elemento('div', 's5-dados');
            dados.append(elemento('p', 's5-rotulo', formacao.tipo),
                         elemento('h3', 's5-curso', formacao.curso),
                         elemento('p', 's5-instituicao', formacao.instituicao),
                         elemento('p', 's5-descricao', formacao.descricao));
            linha.append(marca, dados);
            if (formacao.periodo) linha.append(elemento('p', 's5-periodo', formacao.periodo));
            lista.append(linha);
        });
        destino.replaceChildren(lista);
    }

    /* 6. PESQUISA — uma única faixa verde-clara, com ilustração decorativa.
       O SVG abaixo é fixo e original; não carrega arquivos nem bibliotecas. */
    function renderizarPesquisa(destino) {
        if (!PESQUISA) return;
        const destaque = elemento('article', 's5-pesquisa s5-revelar');
        const texto = elemento('div', 's5-pesquisa-texto');
        texto.append(elemento('p', 's5-rotulo', PESQUISA.rotulo),
                     elemento('h3', 's5-pesquisa-titulo', PESQUISA.titulo),
                     elemento('p', 's5-descricao', PESQUISA.descricao));
        if (PESQUISA.orientador) texto.append(elemento('p', 's5-orientador', `Orientação: ${PESQUISA.orientador}`));
        const direto = PESQUISA.linkPublico && linkExterno(PESQUISA.linkPublico, 'Consultar TCC no repositório da UFU');
        const demonstracao = elemento('a', 's5-link', 'Conhecer o projeto →');
        demonstracao.href = PESQUISA.projeto;
        texto.append(demonstracao);
        if (direto) texto.append(direto);
        const arte = elemento('div', 's5-arte');
        arte.setAttribute('aria-hidden', 'true');
        // Apenas marcação SVG constante, sem dados externos interpolados.
        arte.innerHTML = `<svg viewBox="0 0 290 200" xmlns="http://www.w3.org/2000/svg" fill="none">
            <circle cx="153" cy="98" r="84" fill="#d9f1e5"/>
            <g stroke="#007a55" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="30" y="22" width="228" height="143" rx="10" fill="#fff"/>
                <path d="M30 43h228" stroke="#b4dfcc"/>
                <circle cx="42" cy="33" r="2" fill="#007a55"/><circle cx="51" cy="33" r="2" fill="#007a55"/><circle cx="60" cy="33" r="2" fill="#007a55"/>
                <rect x="46" y="55" width="64" height="30" rx="4" fill="#e8f7ef" stroke="#c1e5d4"/>
                <path d="M55 64h30m-30 10h19"/>
                <rect x="118" y="55" width="124" height="30" rx="4" fill="#f1faf5" stroke="#c1e5d4"/>
                <path d="M127 75l13-6 12 3 17-11 13 7 17-8 14 3 19-5"/>
                <path d="M46 94v55h196" stroke="#b4dfcc"/>
                <path d="M46 115h196m-196 17h196" stroke="#d9ebe2" stroke-dasharray="3 5"/>
                <path d="M48 136l27-12 20 7 25-21 23 7 25-18 26 9 22-15 23 2" stroke-width="2.8"/>
                <path d="M124 165v15m40-15v15m-61 3h82" stroke-width="3"/>
            </g></svg>`;
        destaque.append(texto, arte);
        destino.replaceChildren(destaque);
        destino.hidden = false;
    }

    /* 7. CERTIFICAÇÕES — listas simples, sem repetir os cards de competências. */
    function renderizarCertificacoes(destino) {
        if (!CERTIFICACOES.length) return;
        const lista = elemento('ul', 's5-certificacoes');
        CERTIFICACOES.forEach(cert => {
            const item = elemento('li', 's5-certificacao s5-revelar');
            const texto = elemento('div');
            texto.append(elemento('h4', 's5-cert-nome', cert.nome),
                         elemento('p', 's5-descricao', [cert.instituicao, cert.ano].filter(Boolean).join(' · ')));
            item.append(texto);
            const link = cert.link && linkExterno(cert.link, 'Ver certificado');
            if (link) item.append(link);
            lista.append(item);
        });
        destino.replaceChildren(elemento('h3', 's5-cert-titulo', 'Cursos e certificações'), lista);
        destino.hidden = false;
    }

    /* 8. ANIMAÇÃO DE ENTRADA
       Anima apenas quando o conteúdo aparece na tela; não esconde textos
       caso o navegador não suporte o recurso. Respeita movimento reduzido. */
    function configurarAnimacao(secao) {
        if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const observador = new IntersectionObserver(entradas => {
            entradas.forEach(entrada => {
                if (entrada.isIntersecting) {
                    entrada.target.classList.add('s5-visivel');
                    observador.unobserve(entrada.target);
                }
            });
        }, { threshold: 0.08 });
        secao.querySelectorAll('.s5-revelar').forEach(no => observador.observe(no));
    }

    /* 9. INICIALIZAÇÃO — o script é carregado com defer no index. */
    const secao = document.getElementById('sessao5');
    if (!secao) return;
    const formacoes = document.getElementById('Formacoes_s5');
    const pesquisa = document.getElementById('Pesquisa_s5');
    const certificacoes = document.getElementById('Certificacoes_s5');
    if (!formacoes || !pesquisa || !certificacoes) return;
    renderizarFormacoes(formacoes);
    renderizarPesquisa(pesquisa);
    renderizarCertificacoes(certificacoes);
    configurarAnimacao(secao);
})();

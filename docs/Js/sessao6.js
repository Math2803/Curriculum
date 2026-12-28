// Dados públicos preparados pelo painel. Guarde a cópia editável fora do site.
(() => {
    const ATIVIDADES = window.portfolio.atividades;
    // CONFIGURAÇÃO: quantidade de itens iniciais e pasta dos documentos.
    const LIMITE_INICIAL = 3;
    const PASTA = 'Documentos/Certificados/';
    const secao = document.getElementById('sessao6');
    if (!secao) return;
    const $ = id => document.getElementById(id);
    const modal = $('Modal_s6');
    const lista = $('Lista_s6');
    const mais = $('Mais_s6');
    let expandido = false;
    let ultimoBotao = null;
    // textContent protege a estrutura HTML de caracteres especiais nos títulos.
    function criar(tag, classe, texto) {
        const e = document.createElement(tag);
        if (classe) e.className = classe;
        if (texto !== undefined) e.textContent = texto;
        return e;
    }
    function metadados(item) {
        return [item.instituicao, item.ano, item.horas != null ? `${item.horas} h` : null].filter(v => v != null && v !== '').join(' · ');
    }
    function caminho(item, sufixo) { return PASTA + encodeURIComponent(item.arquivo) + sufixo; }
    // Um link comum continua funcionando se o navegador não suportar dialog.
    function linkDocumento(item) {
        if (!item.pdf) return null;
        const a = criar('a', 's6-link', 'Ver documento ↗');
        a.href = item.pdf;
        a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.setAttribute('aria-label', `Ver documento: ${item.titulo}`);
        a.addEventListener('click', e => {
            if (!item.paginas || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || typeof modal?.showModal !== 'function') return;
            e.preventDefault(); ultimoBotao = a; abrirDocumento(item);
        });
        return a;
    }
    // O modal carrega as páginas somente quando alguém abre o documento.
    function abrirDocumento(item) {
        $('ModalTitulo_s6').textContent = item.titulo;
        const nota = $('ModalNota_s6');
        // Os arquivos públicos de sete atividades são recortes dos originais.
        // O certificado WAGO foi conferido e permanece na íntegra.
        nota.hidden = item.arquivo === 'wago-codesys';
        nota.textContent = 'Cópia parcial para consulta. O documento completo pode ser solicitado por e-mail.';
        $('Pdf_s6').href = item.pdf;
        const paginas = $('Paginas_s6'); paginas.replaceChildren();
        for (let i = 1; i <= item.paginas; i++) {
            const img = criar('img', 's6-pagina');
            img.src = caminho(item, `-${i}.webp`);
            img.alt = `${item.titulo} — página ${i} de ${item.paginas}`;
            img.loading = 'lazy';
            img.addEventListener('error', () => img.replaceWith(criar('p', 's6-modal-nota', 'Prévia indisponível. Use o link para abrir o PDF.')));
            paginas.append(img);
        }
        if (!item.paginas) paginas.append(criar('p', 's6-modal-nota', 'Use o link abaixo para consultar o PDF.'));
        modal.showModal();
        paginas.scrollTop = 0;
    }
    $('Fechar_s6').addEventListener('click', () => modal.close());
    modal.addEventListener('click', e => {
        // Fecha ao clicar fora da janela, não em seu conteúdo.
        const r = modal.getBoundingClientRect();
        if (e.target === modal && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) modal.close();
    });
    modal.addEventListener('close', () => { $('Paginas_s6').replaceChildren(); ultimoBotao?.focus(); });
    // DESTAQUES: uma única faixa editorial com duas colunas, sem grade de cards.
    const destaques = ATIVIDADES.filter(a => a.destaque);
    if (destaques.length) {
        const bloco = $('Destaques_s6'); bloco.className = 's6-destaques';
        const topo = criar('div', 's6-destaques-topo');
        topo.append(criar('p', 's6-rotulo', 'Marcos da trajetória'), criar('h3', '', 'Experiências em destaque'));
        bloco.append(topo);
        const grade = criar('div', 's6-destaques-grade');
        destaques.forEach(item => {
            const artigo = criar('article', 's6-destaque');
            const texto = criar('div', 's6-destaque-texto');
            texto.append(criar('p', 's6-rotulo', item.tipo), criar('h4', '', item.titulo), criar('p', 's6-meta', metadados(item)), criar('p', 's6-descricao', item.descricao));
            const link = linkDocumento(item); if (link) texto.append(link);
            artigo.append(texto);
            if (item.arquivo && item.paginas) {
                const img = criar('img', 's6-miniatura'); img.src = caminho(item, '-1.webp'); img.alt = ''; img.loading = 'lazy';
                img.addEventListener('error', () => img.remove()); artigo.append(img);
            }
            grade.append(artigo);
        });
        bloco.append(grade); bloco.hidden = false;
    }
    // HISTÓRICO: os destaques não são repetidos. Ordena os demais por ano.
    const historico = ATIVIDADES.filter(a => !a.destaque).sort((a,b) => (b.ano ?? 0) - (a.ano ?? 0));
    function renderizarHistorico() {
        const visiveis = expandido ? historico : historico.slice(0, LIMITE_INICIAL);
        lista.replaceChildren();
        visiveis.forEach(item => {
            const li = criar('li', 's6-item');
            const marca = criar('span', 's6-ano', item.ano ?? '—'); marca.setAttribute('aria-hidden','true');
            const texto = criar('div', 's6-item-texto');
            texto.append(criar('p', 's6-rotulo', `${item.tipo} · ${item.categoria}`), criar('h4', '', item.titulo), criar('p', 's6-meta', metadados(item)));
            if (item.descricao) {
                const detalhes = criar('details', 's6-detalhes');
                detalhes.append(criar('summary', '', 'Detalhes da atividade'), criar('p', 's6-descricao', item.descricao)); texto.append(detalhes);
            }
            li.append(marca, texto); const link = linkDocumento(item); if (link) li.append(link); lista.append(li);
        });
        $('Contador_s6').textContent = `${visiveis.length} de ${historico.length} atividades`;
        mais.hidden = historico.length <= LIMITE_INICIAL;
        mais.setAttribute('aria-expanded', String(expandido));
        mais.textContent = expandido ? 'Mostrar menos ↑' : `Ver todas as atividades (${historico.length}) ↓`;
    }
    mais.addEventListener('click', () => { expandido = !expandido; renderizarHistorico(); });
    if (historico.length) { renderizarHistorico(); $('Historico_s6').hidden = false; }
})();

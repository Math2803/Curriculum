/* ================================================================
   RODAPÉ — COMPORTAMENTO
   Executado com defer, depois que o HTML estiver disponível.
   Não usa dependências nem altera as outras seções do site.
   ============================================================== */
(() => {
    'use strict';
    const rodape = document.getElementById('contato');
    if (!rodape) return;

    // 1. Atualiza o copyright usando o ano local do visitante.
    const ano = document.getElementById('Ano_rodape');
    if (ano) ano.textContent = String(new Date().getFullYear());

    // 2. A apresentação é a fonte principal dos links. Se você atualizar
    //    seu LinkedIn, GitHub, e-mail ou currículo lá, o rodapé acompanha.
    //    Os links no HTML são mantidos como fallback sem JavaScript.
    const origens = {
        linkedin: '#Redes a[aria-label="LinkedIn"]',
        github: '#Redes a[aria-label="GitHub"]',
        email: '#Redes a[href^="mailto:"]',
        curriculo: '#Btn_mais a[download]'
    };
    Object.entries(origens).forEach(([tipo, seletor]) => {
        const origem = document.querySelector(seletor);
        const destino = origem?.getAttribute('href');
        if (!destino) return;
        rodape.querySelectorAll(`[data-rp-link="${tipo}"]`).forEach(link => {
            link.setAttribute('href', destino);
            if (tipo === 'curriculo') {
                link.setAttribute('download', origem.getAttribute('download') || '');
            }
        });
    });

    // 3. Voltar ao topo: o link nativo é o fallback. Com JavaScript,
    //    fazemos rolagem suave e movemos o foco para a apresentação.
    const topo = document.getElementById('Topo_rodape');
    topo?.addEventListener('click', evento => {
        // Preserva Ctrl/Cmd+clique, Shift+clique e outros comportamentos nativos.
        if (evento.defaultPrevented || evento.button !== 0 || evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
        const inicio = document.getElementById('inicio');
        if (!inicio) return;
        evento.preventDefault();
        const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const apresentacao = document.getElementById('sessao1');
        apresentacao?.focus({ preventScroll: true });
        // Substitui o fragmento atual sem provocar outro salto de rolagem.
        try { history.replaceState(history.state, '', '#inicio'); } catch { /* O scroll continua mesmo se o navegador bloquear a alteração. */ }
        window.scrollTo({ top: 0, behavior: reduzir ? 'instant' : 'smooth' });
    });
})();

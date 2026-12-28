// Este arquivo liga o painel ao site. Para mudar textos, use o Pages CMS.
// O navegador lê os arquivos publicados no GitHub. Nenhuma senha é necessária.
function carregarScript(nome) {
    // Cada seção precisa dos dados antes de montar seus cartões.
    return new Promise((ok, erro) => {
        const script = document.createElement('script');
        script.src = 'Js/' + nome + '.js';
        script.onload = ok;
        script.onerror = erro;
        document.head.append(script);
    });
}

// Uma barra inicial levaria ao domínio principal, fora da pasta Curriculum.
// Aceitamos apenas imagens e documentos locais nas pastas previstas.
function arquivoLocal(caminho) {
    const valor = String(caminho || '').replace(/^\/+/, '');
    return /^(Imagens|Documentos)\//.test(valor) && !/\.\.|[:\\]/.test(valor) ? valor : '';
}

function preparar(d) {
    // O painel pode omitir campos vazios. Listas vazias evitam erros nesse caso.
    const lista = valor => Array.isArray(valor) ? valor : [];
    for (const chave of ['projetos','experiencias','competencias','formacoes','atividades'])
        d[chave] = lista(d[chave]);
    for (const p of d.projetos) {
        for (const campo of ['tecnologias','areas','etapas']) p[campo] = lista(p[campo]);
        p.capa = arquivoLocal(p.capa) || 'Imagens/Garra.png';
        p.legenda ||= '';
        p.categoria ||= 'Projeto';
        // O identificador faz parte do endereço. Mantenha-o ao mudar o título.
        p.link = 'projeto.html?id=' + encodeURIComponent(p.id);
    }
    for (const e of d.experiencias) e.competencias = lista(e.competencias);
    for (const a of d.competencias) {
        a.resumo = lista(a.resumo);
        a.conhecimentos = lista(a.conhecimentos);
        // Os projetos relacionados aparecem automaticamente em cada área.
        a.projetos = d.projetos.filter(p => p.areas.includes(a.id)).map(p => ({
            nome:p.titulo, descricao:p.descricao, link:p.link, textoLink:'Explorar projeto'
        }));
    }
    const tcc = d.projetos.find(p => p.id === d.pesquisa?.projeto);
    d.pesquisa = tcc ? {...d.pesquisa, titulo:tcc.nome || tcc.titulo,
        descricao:tcc.descricao, projeto:tcc.link} : null;

    // Apenas estes certificados já têm imagens de prévia. PDFs novos abrem diretamente.
    const previas = {'wago-codesys':1,'ciencia-viva':2,'inteligencia-emocional':1,
        oratoria:1,ingles:2,lideranca:2,'semana-2018':2,'semana-2017':2};
    for (const a of d.atividades) {
        a.pdf = arquivoLocal(a.pdf);
        const nome = /^Documentos\/Certificados\/([\w-]+)\.pdf$/.exec(a.pdf)?.[1];
        a.paginas = Object.hasOwn(previas,nome) ? previas[nome] : 0;
        a.arquivo = a.paginas ? nome : '';
    }
    return d;
}

function mostrarPerfil(p) {
    const buscar = seletor => document.querySelector(seletor);
    document.title = p.nome + ' | ' + p.area;
    buscar('meta[name="description"]').content = p.completo + ' — ' + p.descricao;
    // Alteramos apenas os trechos de texto para preservar ícones, ponto verde e ano.
    buscar('#nome').firstChild.nodeValue = p.nome;
    buscar('.rp-local').lastChild.nodeValue = ' ' + p.local;
    buscar('.rp-final p').lastChild.nodeValue = ' ' + p.nome + '. ' + p.local;
    buscar('.rp-marca').setAttribute('aria-label',p.nome + ', início');
    buscar('.rp-nome').textContent = p.nome;
    buscar('.formacao').textContent = buscar('.rp-formacao').textContent = p.area;
    buscar('.Texto_destaque').textContent = p.descricao;
    buscar('#Titulo_rodape').textContent = p.convite || 'Contato';
    buscar('.rp-descricao').textContent = p.mensagem || '';
    buscar('#Imagem_s1 img').src = arquivoLocal(p.foto) || 'Imagens/Garra.png';
    for (const a of document.querySelectorAll('a[download]')) a.href = arquivoLocal(p.cv);
    for (const a of document.querySelectorAll('a[href^="mailto:"]')) a.href = 'mailto:' + p.email;
    for (const rede of ['LinkedIn','GitHub']) {
        const url = p[rede.toLowerCase()];
        if (/^https:\/\//i.test(url)) buscar('#Redes a[aria-label="'+rede+'"]').href = url;
    }
}

async function iniciar() {
    // As sete leituras acontecem em paralelo, sempre no próprio site.
    const dados = {};
    await Promise.all(['perfil','projetos','experiencias','competencias','formacoes','pesquisa','atividades'].map(async nome => {
        const resposta = await fetch('dados/' + nome + '.json', {cache:'no-cache'});
        if (!resposta.ok) throw new Error('Erro ao ler ' + nome);
        dados[nome] = await resposta.json();
    }));
    window.portfolio = preparar(dados);
    if (document.body.dataset.pagina === 'projeto') return abrirProjeto(dados);
    mostrarPerfil(dados.perfil);
    for (const nome of ['navegacao','sessao2','sessao3','sessao4','sessao5','sessao6','rodape'])
        await carregarScript(nome);
    // Restaura o destino de links como index.html#sessao2 após montar o conteúdo.
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

iniciar().catch(erro => {
    console.error(erro);
    const aviso = document.getElementById("aviso") || document.createElement("p");
    if (!aviso.isConnected) document.body.prepend(aviso);
    aviso.hidden = false;
    aviso.textContent = location.protocol === 'file:' ? 'Abra o site por um servidor local ou no GitHub Pages.' : 'Não foi possível carregar todo o conteúdo. Tente atualizar a página.';
});

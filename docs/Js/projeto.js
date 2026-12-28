// Os textos do painel são escapados antes de entrar no HTML.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const externo=s=>{try{return new URL(s).protocol==='https:'}catch{return false}};
function pagina(p,perfil,prox,i){
 const passos=p.etapas.filter(e=>e.nome||e.descricao).map(e=>`<li><h3>${esc(e.nome)}</h3><p>${esc(e.descricao)}</p></li>`).join('');
 let demo='';
 if(p.demonstracao==='disponibilidade')demo="<section class=\"ensaio\">\n            <p class=\"rotulo\">Exemplo interativo · Dados fictícios</p>\n            <h2>Disponibilidade inerente</h2>\n            <p>Ajuste os tempos em minutos para comparar o cenário com a referência de 120 minutos entre falhas e 10 minutos de reparo.</p>\n            <form id=\"exemplo\">\n                <div>\n                    <label for=\"mtbf\">Tempo médio entre falhas (MTBF) <output id=\"tempo1\" for=\"mtbf\">120 min</output></label>\n                    <input id=\"mtbf\" type=\"range\" min=\"30\" max=\"360\" step=\"5\" value=\"120\">\n                    <label for=\"mttr\">Tempo médio de reparo (MTTR) <output id=\"tempo2\" for=\"mttr\">10 min</output></label>\n                    <input id=\"mttr\" type=\"range\" min=\"1\" max=\"60\" value=\"10\">\n                    <button type=\"reset\">Restaurar referência</button>\n                </div>\n                <div class=\"resultado\" aria-live=\"polite\">\n                    Disponibilidade\n                    <strong id=\"valor\">92,31%</strong>\n                    <span id=\"diferenca\">Igual à referência</span>\n                </div>\n            </form>\n            <noscript>Ative o JavaScript para recalcular o exemplo.</noscript>\n            <p class=\"nota\">Cálculo simplificado de MTBF ÷ (MTBF + MTTR). Este exemplo não calcula o OEE nem executa a previsão probabilística do SRS.</p>\n        </section>\n        \n    ";
 if(p.demonstracao==='producao')demo=`<section class="ensaio"><p class="rotulo">Experimento · valores fictícios</p><h2>O efeito da troca de produto</h2>
 <p>Distribua 90 minutos entre dois produtos. O produto A tem velocidade de 100 peças por minuto e o B, de 80. Compare com a estimativa de 9.000 peças que considera apenas o produto A.</p>
 <form onsubmit="return false"><div><label for="minutos">Minutos de A e B <output id="mix"></output></label><input type="range" min="0" max="90" value="60" id="minutos"></div>
 <div class="resultado" aria-live="polite">Produção de referência<strong id="total"></strong><span id="desvio"></span></div></form></section>
 `;
 if(p.demonstracao==='fluxo')demo=`<section class="ensaio"><p class="rotulo">Demonstração · registro fictício</p><h2>Conferência do registro</h2>
 <p>Simule a conferência da inspeção da Linha 01. O exemplo não envia arquivos nem acessa o SharePoint.</p>
 <label class="check"><input type="checkbox" id="foto"> Imagem de inspeção anexada</label>
 <div class="resultado" role="status" id="situacao">Exportação bloqueada. Falta a imagem da inspeção.</div></section>
 `;
 return `<header class="limite barra"><a id="Titulo" href="index.html" aria-label="Início">MV<span class="ponto">.</span></a><a class="retorno" href="index.html#sessao2">← Todos os projetos</a></header>
 <main class="limite"><section class="apresenta"><div><p class="rotulo">Projeto ${String(i+1).padStart(2,'0')} / ${esc(p.categoria)}</p>
 <h1>${esc(p.nome||p.titulo)}</h1><p class="lead">${esc(p.chamada||p.descricao)}</p><p class="ferramentas">${esc(p.tecnologias.join(' · '))}</p>
 ${externo(p.midia)?'<a class="video" target="_blank" rel="noopener noreferrer" href="'+esc(p.midia)+'">Ver demonstração ↗</a>':''}</div>
 <figure><img src="${esc(p.capa)}" alt="${esc(p.titulo)}"><figcaption>${esc(p.legenda)}</figcaption></figure></section>
 ${p.entrega?'<aside class="entrega"><span>Entrega</span><b>'+esc(p.entrega)+'</b></aside>':''}
 <section class="metodo"><h2>${esc(p.pergunta||'O desafio')}</h2><p class="lead">${esc(p.contexto||p.descricao)}</p>${passos?'<ol>'+passos+'</ol>':''}</section>${demo}</main>
 <footer class="limite"><a href="index.html#contato">Falar com ${esc(perfil.nome)}</a>${prox!==p?'<a href="'+esc(prox.link)+'">'+esc(prox.titulo)+' →</a>':''}</footer>`;
}

async function abrirProjeto(d) {
    const lista = d.projetos;
    const id = new URLSearchParams(location.search).get("id");
    const i = lista.findIndex(item => item.id === id);
    if (i < 0) {
        document.getElementById("aviso").textContent = "Projeto não encontrado. Volte à lista de projetos.";
        return;
    }
    const item = lista[i];
    document.title = (item.nome || item.titulo) + " | " + d.perfil.nome;
    document.body.innerHTML = pagina(item, d.perfil, lista[(i+1)%lista.length], i);
    const scripts = {disponibilidade:"disponibilidade", producao:"mix", fluxo:"fluxo"};
    if (Object.hasOwn(scripts, item.demonstracao)) await carregarScript(scripts[item.demonstracao]);
}

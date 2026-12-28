// Este exemplo calcula apenas a disponibilidade inerente com tempos fictícios.
// As duas entradas usam a mesma unidade. Nenhum dado sai do navegador.
{
    const campo = id => document.getElementById(id);
    const falhas = campo("mtbf");
    const reparos = campo("mttr");
    const percentual = (a, b) => 100 * a / (a + b);
    const referencia = percentual(Number(falhas.defaultValue), Number(reparos.defaultValue));
    const formatar = valor => valor.toLocaleString("pt-BR", {
        minimumFractionDigits: 2, maximumFractionDigits: 2
    });

    function atualizar() {
        // O navegador fornece os valores como texto. Convertê-los evita concatenar
        // os minutos no lugar de somá-los. Os mínimos dos controles são positivos.
        const a = Number(falhas.value);
        const b = Number(reparos.value);
        const atual = percentual(a, b);
        const delta = atual - referencia;
        campo("tempo1").textContent = a + " min";
        campo("tempo2").textContent = b + " min";
        campo("valor").textContent = formatar(atual) + "%";
        campo("diferenca").textContent = Math.abs(delta) < 0.005
            ? "Igual à referência"
            : formatar(Math.abs(delta)) + " p.p. " + (delta > 0 ? "acima" : "abaixo") + " da referência";
    }
    campo("exemplo").addEventListener("input", atualizar);
    // O evento reset ocorre antes de o navegador restaurar os valores originais.
    campo("exemplo").addEventListener("reset", () => requestAnimationFrame(atualizar));
    atualizar();
}

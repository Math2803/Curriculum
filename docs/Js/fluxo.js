// Caixa de verificação demonstrativa. Não acessa arquivos nem serviços.
{
 const campo=document.getElementById('foto');
 function conferir(){
  document.getElementById('situacao').textContent=campo.checked?'Registro completo. O documento já poderia ser gerado.':'Exportação bloqueada. Falta a imagem da inspeção.';
 }
 campo.addEventListener('change',conferir);
 conferir();
}
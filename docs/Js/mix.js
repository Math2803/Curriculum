// Produção nominal de dois produtos ao longo de um turno ilustrativo.
{
 const minutos=document.getElementById('minutos');
 function calcular(){
  const a=Number(minutos.value), b=90-a, total=a*100+b*80;
  document.getElementById('mix').textContent=a+' min / '+b+' min';
  document.getElementById('total').textContent=total.toLocaleString('pt-BR');
  document.getElementById('desvio').textContent=(9000-total).toLocaleString('pt-BR')+' peças de diferença';
 }
 minutos.addEventListener('input',calcular);
 calcular();
}
/* Tema: aparelho (padrão), claro ou escuro. Carrega no <head> para não piscar. */
(()=>{
 const nomes={auto:'Tema: do aparelho',light:'Tema: claro',dark:'Tema: escuro'},ordem=Object.keys(nomes);
 const sistema=matchMedia('(prefers-color-scheme: dark)');
 let tema='auto',botao;
 const ler=()=>{try{const t=localStorage.getItem('tema');tema=ordem.includes(t)?t:'auto'}catch(e){}};
 function aplicar(){
  if(tema==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=tema;
  const escuro=tema==='dark'||(tema==='auto'&&sistema.matches);
  document.querySelector('meta[name=theme-color]').content=escuro?'#101a30':'#eef1f6';
  if(botao)botao.textContent=nomes[tema];
 }
 ler();aplicar();
 sistema.addEventListener('change',aplicar);
 addEventListener('storage',()=>{ler();aplicar()});
 addEventListener('DOMContentLoaded',()=>{
  botao=document.getElementById('tema');
  botao.onclick=()=>{tema=ordem[(ordem.indexOf(tema)+1)%3];try{localStorage.setItem('tema',tema)}catch(e){}aplicar()};
  aplicar();
 });
})();

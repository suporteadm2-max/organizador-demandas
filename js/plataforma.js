/* Sessão, push e automação */
let editando=false;
const aviso=m=>$('#aviso').textContent=m;
addEventListener('unhandledrejection',e=>aviso(e.reason.message));
function telaLogin(){
 editando=true;$('#nav').replaceChildren();
 const s=h('input',{type:'password',autocomplete:'current-password'});
 const entrar=async()=>{const r=await api('/login',{method:'POST',json:{senha:s.value}});localStorage.setItem('token',(await r.json()).token);aviso('');iniciar()};
 s.onkeydown=e=>{if(e.key==='Enter')entrar()};
 $('#view').replaceChildren(h('label',{},'Senha',s),h('button',{className:'p',textContent:'Entrar',onclick:entrar}));
}
async function ativarPush(){
 if(await Notification.requestPermission()!=='granted')return aviso('Notificações bloqueadas no navegador.');
 const{chave}=await(await api('/push/chave')).json();
 const reg=await navigator.serviceWorker.ready;
 const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(atob(chave.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))});
 await api('/push',{method:'POST',json:sub});
 aviso('Notificações ativadas neste aparelho.');
}
async function sair(){await api('/sair',{method:'POST'});localStorage.removeItem('token');tarefas=[];telaLogin()}
function telaAutomacao(v){
 const p=h('textarea',{rows:3,placeholder:'Ex.: concluir as ordens de serviço de hoje'}),out=h('div');
 const montar=async()=>{out.replaceChildren();
  const plano=await(await api('/automacao/plano',{method:'POST',json:{prompt:p.value,hoje:dia(new Date())}})).json();
  aviso('');
  out.append(h('h2',{textContent:`Revisão: ${plano.acao} ${plano.itens.length} demanda(s)`}),...plano.itens.map(t=>h('p',{textContent:`${t.titulo} (${fmt(t.prazo)})`})));
  if(plano.itens.length)out.append(h('button',{className:'p',textContent:'Confirmar e executar',onclick:async e=>{e.target.disabled=true;const{resultado}=await(await api('/automacao/executar',{method:'POST',json:{id:plano.id}})).json();tarefas=await Repo.listar();out.replaceChildren(...resultado.map(x=>h('p',{textContent:x})))}}),h('button',{textContent:'Cancelar',onclick:()=>out.replaceChildren()}));
 };
 v.append(h('h2',{textContent:'Automação'}),h('p',{textContent:'Ações: concluir, favoritar, adiar (1 dia) e enviar (quando houver plataforma). Nada roda sem sua confirmação.'}),h('label',{},'Seu prompt',p),h('button',{className:'p',textContent:'Montar plano',onclick:montar}),out);
}

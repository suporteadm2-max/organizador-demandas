let tarefas=[],aba='Agenda',mes=new Date(),sel=dia(new Date()),urls=[];
const ordenar=l=>l.sort((a,b)=>(a.prazo||'9').localeCompare(b.prazo||'9'));
const perto=t=>!t.feita&&t.prazo&&new Date(t.prazo)-Date.now()<=t.antes*6e4;

function cartao(t){
 return h('div',{className:'t'+(perto(t)?' u':'')+(t.feita?' ok':'')},
  h('input',{type:'checkbox',checked:t.feita,ariaLabel:'Concluída',onchange:async e=>{t.feita=e.target.checked;await Repo.salvar(t);tela()}}),
  h('div',{className:'sp',tabIndex:0,onclick:()=>editar(t),onkeydown:e=>{if(e.key==='Enter')editar(t)}},
   h('b',{textContent:t.titulo}),
   h('div',{className:'meta',textContent:`${t.tipo}, prazo: ${fmt(t.prazo)}${t.anexos.length?`, ${t.anexos.length} anexo(s)`:''}${perto(t)?(new Date(t.prazo)<Date.now()?' (atrasada)':' (vence em breve)'):''}`})),
  h('button',{textContent:t.fav?'★':'☆',ariaLabel:'Favoritar',ariaPressed:String(t.fav),onclick:async()=>{t.fav=!t.fav;await Repo.salvar(t);tela()}}));
}
const lista=(l,vazio)=>l.length?ordenar(l).map(cartao):[h('p',{className:'meta',textContent:vazio})];

function tela(){
 editando=false;
 urls.forEach(URL.revokeObjectURL);urls=[];
 $('#nav').replaceChildren(...['Agenda','Todas','Favoritas','Automação'].map(n=>h('button',{textContent:n,ariaCurrent:n===aba?'page':null,onclick:()=>{aba=n;tela()}})),h('span',{className:'sp'}),h('button',{className:'p',textContent:'Nova demanda',onclick:()=>editar()}));
 const v=$('#view');v.replaceChildren();
 if(aba==='Agenda'){
  const a=mes.getFullYear(),m=mes.getMonth(),ir=n=>{mes=new Date(a,m+n,1);tela()};
  const cal=h('div',{className:'cal'},...'DSTQQSS'.split('').map(x=>h('span',{className:'meta',textContent:x})));
  for(let i=0;i<new Date(a,m,1).getDay();i++)cal.append(h('span'));
  for(let d=1;d<=new Date(a,m+1,0).getDate();d++){const k=dia(new Date(a,m,d)),n=tarefas.filter(t=>(t.prazo||t.postagem).slice(0,10)===k).length;
   cal.append(h('button',{className:k===sel?'sel':'',ariaLabel:`Dia ${d}, ${n} demanda(s)`,onclick:()=>{sel=k;tela()}},String(d),h('small',{textContent:n?'● '+n:''})))}
  v.append(h('div',{className:'row'},h('h2',{className:'sp',textContent:mes.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}),h('button',{textContent:'‹',ariaLabel:'Mês anterior',onclick:()=>ir(-1)}),h('button',{textContent:'›',ariaLabel:'Próximo mês',onclick:()=>ir(1)})),cal,
   h('h2',{textContent:'Dia '+sel.split('-').reverse().join('/')}),...lista(tarefas.filter(t=>(t.prazo||t.postagem).slice(0,10)===sel),'Nada neste dia. Toque em “Nova demanda” para registrar.'));
 }else if(aba==='Todas')v.append(...lista([...tarefas],'Nenhuma demanda ainda.'));
 else if(aba==='Favoritas')v.append(...lista(tarefas.filter(t=>t.fav),'Toque na estrela de uma demanda para vê-la aqui.'));
 else telaAutomacao(v);
 if('PushManager' in window)v.append(h('p',{},h('button',{textContent:'Ativar notificações neste aparelho',onclick:ativarPush})));
 v.append(h('button',{textContent:'Sair',onclick:sair}));
}

function editar(orig){
 editando=true;
 const t=orig?{...orig,anexos:[...orig.anexos]}:{id:crypto.randomUUID(),titulo:'',desc:'',tipo:'Tarefa',postagem:agoraLocal(),prazo:sel+'T18:00',antes:60,fav:false,feita:false,anexos:[]};
 const campo=(rot,el,k)=>{el.value=t[k];el.oninput=()=>t[k]=el.value;return h('label',{},rot,el)};
 const opc=(vals)=>h('select',{},...vals.map(([v,n])=>h('option',{value:v,textContent:n})));
 const med=h('div',{className:'med'}),erro=h('p',{className:'meta',role:'alert'});
 const anexos=()=>med.replaceChildren(...t.anexos.map((f,i)=>{const video=(f.blob?.type||f.tipo).startsWith('video'),el=h(video?'video':'img',video?{controls:true}:{alt:f.nome});
  const mostrar=b=>{const u=URL.createObjectURL(b);urls.push(u);el.src=u};
  f.blob?mostrar(f.blob):api('/anexos/'+f.id).then(r=>r.blob()).then(mostrar);
  return h('div',{},el,h('div',{className:'meta',textContent:f.nome.slice(0,18)}),h('button',{textContent:'Remover',onclick:()=>{if(f.id)(t.remover??=[]).push(f.id);t.anexos.splice(i,1);anexos()}}))}));
 const up=h('input',{type:'file',accept:'image/*,video/*',multiple:true,onchange:()=>{for(const f of up.files)t.anexos.push({nome:f.name,blob:f});up.value='';anexos()}});
 let certeza=false;
 $('#view').replaceChildren(h('h2',{textContent:orig?'Editar demanda':'Nova demanda'}),
  campo('Título',h('input'),'titulo'),campo('Descrição',h('textarea',{rows:3}),'desc'),
  campo('Tipo',opc([['Tarefa','Tarefa'],['Demanda','Demanda'],['Ordem de serviço','Ordem de serviço']]),'tipo'),
  campo('Data e horário da postagem',h('input',{type:'datetime-local'}),'postagem'),
  campo('Prazo',h('input',{type:'datetime-local'}),'prazo'),
  campo('Lembrar antes do prazo',opc([[15,'15 minutos'],[60,'1 hora'],[180,'3 horas'],[1440,'1 dia']]),'antes'),
  h('label',{},'Imagens e vídeos',up),med,erro,
  h('div',{className:'row'},h('button',{className:'p',textContent:'Salvar demanda',onclick:async()=>{
    if(!t.titulo.trim()){erro.textContent='Preencha o título.';return}
    try{await Repo.salvar(t)}catch(e){erro.textContent='Não foi possível salvar: '+e.message;return}
    tarefas=await Repo.listar();if(t.prazo||t.postagem)sel=(t.prazo||t.postagem).slice(0,10);mes=new Date(sel+'T12:00');tela();lembrar()}}),
   h('button',{textContent:'Cancelar',onclick:tela}),
   orig&&h('button',{textContent:'Excluir',onclick:async e=>{if(!certeza){certeza=true;e.target.textContent='Confirmar exclusão';return}await Repo.excluir(t.id);tarefas=await Repo.listar();tela()}})));
 anexos();
}

function lembrar(){
 const l=tarefas.filter(perto);
 aviso(l.length?`Prazo próximo ou vencido: ${l.map(t=>t.titulo).join(', ')}`:'');
}
async function iniciar(){tarefas=await Repo.listar();editando=false;tela();lembrar()}
async function sincronizar(){
 if(editando||aba==='Automação'||document.hidden||!localStorage.getItem('token'))return;
 const novas=await Repo.listar();
 if(!editando&&JSON.stringify(novas)!==JSON.stringify(tarefas)){tarefas=novas;tela()}
 lembrar();
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
document.addEventListener('visibilitychange',sincronizar);
setInterval(sincronizar,30000);
localStorage.getItem('token')?iniciar():telaLogin();

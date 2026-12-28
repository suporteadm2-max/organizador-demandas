/* Dados no servidor */
async function api(caminho,opcoes={}){
 const {json,...o}=opcoes;
 o.headers={Authorization:'Bearer '+localStorage.getItem('token')};
 if(json){o.headers['Content-Type']='application/json';o.body=JSON.stringify(json)}
 const r=await fetch(API_URL+caminho,o);
 if(r.status===401&&caminho!=='/login'){localStorage.removeItem('token');telaLogin()}
 if(!r.ok)throw new Error((await r.json().catch(()=>({}))).erro||'Erro no servidor');
 return r;
}
const Repo={
 async listar(){return(await api('/tarefas')).json()},
 async salvar(t){
  const{anexos,...dados}=t;
  dados.alerta=t.prazo?new Date(t.prazo)-t.antes*6e4:null;t.alerta=dados.alerta;
  await api('/tarefas/'+t.id,{method:'PUT',json:dados});
  for(let i=0;i<anexos.length;i++){if(!anexos[i].blob)continue;const f=new FormData();f.append('arquivo',anexos[i].blob,anexos[i].nome);anexos[i]=await(await api(`/tarefas/${t.id}/anexos`,{method:'POST',body:f})).json()}
 },
 async excluir(id){await api('/tarefas/'+id,{method:'DELETE'})}
};

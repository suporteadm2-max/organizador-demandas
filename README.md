# Organizador de demandas (completo)

Use **dois repositórios**: o do app (público, o que você já tem) e um novo, **privado**, para o backend.

## 1. Backend no Railway
Plano Hobby: US$ 5/mês com US$ 5 de uso incluído (excedente é cobrado). O plano gratuito coloca o serviço para dormir, e aí os lembretes falham. Preços consultados em dez/2026.

1. No GitHub, crie o repositório privado `demandas-backend` e envie o **conteúdo** da pasta `backend`.
2. Em railway.com, entre com o GitHub, assine o Hobby e escolha **New Project > Deploy from GitHub repo**.
3. No serviço, em **Variables**, crie:
   - `APP_SENHA`: senha longa e exclusiva (12+ caracteres)
   - `ORIGEM`: `https://SEU-USUARIO.github.io` (sem barra e sem o nome do repositório)
4. Crie um **Volume** ligado ao serviço, com caminho `/data`. **Sem ele, os dados são apagados a cada atualização.**
5. Em **Settings > Networking**, clique em **Generate Domain** e copie o endereço. Deixe o modo de suspensão (serverless) desligado.
6. Em **Settings**, defina um limite de gastos se quiser evitar surpresas.

## 2. Frontend no GitHub Pages
1. Em `frontend/js/config.js`, coloque o endereço do backend (com `https://`, sem barra no final).
2. Envie o **conteúdo** de `frontend` para o repositório do app, substituindo os arquivos.
3. Se ainda não ativou: **Settings > Pages > Deploy from a branch > main > / (root)**.

## 3. Nos aparelhos
Abra o app, entre com a senha, instale (Android: menu > Instalar app; iPhone: Compartilhar > Adicionar à Tela de Início) e toque em **Ativar notificações neste aparelho**. No iPhone, ative pelo app já instalado.

Teste: crie uma demanda com prazo daqui a 20 minutos, lembrete de 15, e feche o app.

## Rodar no computador (opcional)
Node 22.13+: `npm install`, depois `APP_SENHA=umasenhalonga ORIGEM=http://localhost:8080 npm start`. Em outra janela, na pasta `frontend`: `npx serve -l 8080`, com `API_URL='http://localhost:3000'`.

## Tema claro e escuro
O botão no topo alterna entre **do aparelho** (padrão), **claro** e **escuro**. A escolha fica salva em cada aparelho.

**Se já tinha publicado:** envie para o repositório do app `index.html`, `sw.js` e `js/tema.js` (dentro da pasta `js`). Não substitua seu `js/config.js`. O backend não mudou. Depois, feche e reabra o app.

## Comandos da automação
Uma ação (concluir, favoritar, adiar, enviar) e quais demandas (tarefas, demandas, ordens de serviço, hoje, amanhã, atrasadas, favoritas, todas). Ex.: `adiar as ordens de serviço de hoje`.

## Limites atuais
- Um único usuário; sessão de 30 dias. Trocar a senha não encerra sessões abertas: use **Sair** em cada aparelho.
- Precisa de internet para ver e salvar.
- Se dois aparelhos editarem a mesma demanda, vale a última gravação.
- Demandas salvas na versão anterior (só no aparelho) não são importadas.
- Faça cópias de segurança: não há backup automático.
- Anexos: até 100 MB cada; o espaço do volume é limitado.

## Depende da plataforma futura
Implementar `backend/plataforma.js`. A linguagem livre no prompt exigirá ligar um serviço de IA em `backend/automacao.js` (tem custo).

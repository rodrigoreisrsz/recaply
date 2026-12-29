# RAG local do Recaply

Indexa os arquivos de `./docs` (`.md`, `.txt`, `.pdf`) e responde perguntas com um modelo na Groq (groq.com), citando as fontes.
Funciona no terminal e também como o serviço de IA do app (questionários de revisão).

## Instalação

Precisa do Node 22 ou mais novo. No PowerShell:

```powershell
cd C:\Users\rodri\OneDrive\Desktop\recaply\rag
npm install
copy .env.example .env
notepad .env          # preencha GROQ_API_KEY
```

## Indexação

Coloque seus arquivos em `rag\docs` (pode ter subpastas) e rode:

```powershell
npm run ingest
```

A primeira execução baixa o modelo de embeddings para `.models\`. Cada execução refaz o índice
do zero, então rode de novo sempre que mudar algo em `docs`.

## Perguntas

```powershell
npm run query
```

`sair` ou Ctrl+C encerra.

## No app (questionários de fixação)

Deixe o serviço rodando junto com a API Java e o front-end:

Com a API no Docker, o `docker compose` da raiz já sobe o serviço (ele lê `rag/.env`):

```bash
docker compose up -d --build
docker compose logs -f rag     # pronto quando aparecer "Base pronta"
```

Com a API fora do Docker (`mvnw spring-boot:run`), rode aqui na pasta `rag`:

```powershell
npm start            # http://127.0.0.1:3001
```

- Ao criar, editar ou apagar um resumo ou uma anotação, a API atualiza `docs\usuarios\<id>\resumo-<id>.md`.
- Na página do resumo, **Gerar questionário** cria até 5 perguntas e corrige as respostas.
- Cada usuário só alcança os próprios documentos. Os demais arquivos de `docs` valem para todos.
- Se o serviço estiver desligado, o app continua funcionando. O resumo é sincronizado na próxima
  alteração ou quando um questionário for gerado.

## Testes

```powershell
npm test
```

## O que sai da sua máquina

Os embeddings e o banco são locais. Perguntas, respostas, o resumo, as anotações e os trechos
recuperados são enviados à API da Groq.

## Estrutura

```
src/config.js       caminhos, parâmetros e .env
src/chunks.js       divisão do texto (500 caracteres, overlap de 100)
src/embeddings.js   vetores gerados localmente
src/indice.js       indexação completa e atualização de um resumo
src/ingest.js       docs -> vector_db
src/busca.js        top-4 no LanceDB
src/llm.js          system prompt e chamada à Groq
src/query.js        loop no terminal ("npm run query -- 1" inclui o usuário 1)
src/quiz.js         gera e corrige questionários
src/server.js       serviço HTTP usado pela API Java
```

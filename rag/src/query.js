// Consulta: loop no terminal. Pergunta -> top-4 chunks -> Groq -> resposta + fontes
import { createInterface } from 'node:readline/promises'
import { buscar } from './busca.js'
import { config } from './config.js'
import { NAO_ENCONTRADO, responder } from './llm.js'

if (!config.apiKey) {
  console.error('Defina GROQ_API_KEY no arquivo rag/.env (veja .env.example).')
  process.exit(1)
}

// "npm run query -- 1" inclui também os resumos do usuário 1
const usuario = process.argv[2] ?? ''

const rl = createInterface({ input: process.stdin, output: process.stdout, prompt: '\nPergunta> ' })
// a entrada pode fechar com uma resposta ainda em andamento; aí não há mais prompt
let aberto = true
rl.on('close', () => (aberto = false))
console.log('Pergunte sobre os seus documentos ("sair" para encerrar).')
rl.prompt()

for await (const linha of rl) {
  const pergunta = linha.trim()
  if (pergunta === 'sair') break
  if (pergunta) {
    try {
      const chunks = await buscar(pergunta, usuario)
      const texto = chunks.length ? await responder(pergunta, chunks) : NAO_ENCONTRADO
      console.log(`\n${texto}`)
      if (!texto.includes(NAO_ENCONTRADO)) {
        console.log('\nFontes:')
        chunks.forEach((c, i) => console.log(`  [${i + 1}] ${c.caminho} (chunk ${c.indice})`))
      }
    } catch (erro) {
      // falha de rede ou da API não encerra o loop
      console.error(`Erro: ${erro.message}`)
    }
  }
  if (aberto) rl.prompt()
}
rl.close()

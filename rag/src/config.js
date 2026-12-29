import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// caminhos sempre relativos à pasta rag/, não importa de onde o comando é chamado
const raiz = (caminho) => fileURLToPath(new URL(`../${caminho}`, import.meta.url))

// o Node lê o .env sozinho; variáveis já definidas no terminal têm prioridade
if (existsSync(raiz('.env'))) process.loadEnvFile(raiz('.env'))

export const config = {
  pastaDocs: raiz('docs'),
  pastaBanco: raiz('vector_db'),
  pastaModelos: raiz('.models'),
  tabela: 'chunks',
  tamanhoChunk: 500,
  overlap: 100,
  topK: 4,
  modeloEmbedding: process.env.EMBEDDING_MODEL || 'Xenova/paraphrase-multilingual-MiniLM-L12-v2',
  modeloLlm: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
  baseURL: process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1',
  apiKey: process.env.GROQ_API_KEY,
  porta: Number(process.env.RAG_PORT) || 3001,
  // fora do Docker, só a própria máquina alcança o serviço
  host: process.env.RAG_HOST || '127.0.0.1',
}

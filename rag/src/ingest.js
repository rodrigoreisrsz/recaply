// Ingestão: lê ./docs, quebra em chunks, gera os embeddings e grava em ./vector_db
import { config } from './config.js'
import { reindexarTudo } from './indice.js'

const total = await reindexarTudo((caminho, n) =>
  console.log(n ? `- ${caminho}: ${n} chunk(s)` : `! ${caminho}: sem texto (PDF escaneado precisa de OCR)`),
)
console.log(total
  ? `Pronto: ${total} chunk(s) salvos em ${config.pastaBanco}`
  : 'Nada para indexar. Coloque arquivos .md, .txt ou .pdf em rag/docs.')

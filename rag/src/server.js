// Serviço HTTP usado pela API Java. Não é para ficar exposto na internet.
import { createServer } from 'node:http'
import { config } from './config.js'
import { reindexarTudo, removerResumo, salvarResumo } from './indice.js'
import { avaliar, gerarPerguntas } from './quiz.js'

const LIMITE = 100_000

const texto = (v) => typeof v === 'string' && v.trim() !== ''
const inteiro = (v) => Number.isSafeInteger(v) && v > 0

// os ids viram caminho de arquivo e filtro do banco: só número inteiro
const temIds = (c) => inteiro(c.usuario) && inteiro(c.resumoId)
const temResumo = (c) =>
  temIds(c) && texto(c.titulo) && texto(c.conteudo)
  && Array.isArray(c.anotacoes) && c.anotacoes.every((a) => texto(a?.texto))

const ROTAS = {
  '/documentos': { valido: temResumo, executar: salvarResumo },
  '/documentos/remover': { valido: temIds, executar: removerResumo },
  // gerar e avaliar também salvam o resumo: o que foi criado com o serviço desligado entra aqui
  '/questionario': { valido: temResumo, executar: async (c) => (await salvarResumo(c), gerarPerguntas(c)) },
  '/avaliar': {
    valido: (c) => temResumo(c) && texto(c.pergunta) && texto(c.resposta),
    executar: async (c) => (await salvarResumo(c), avaliar(c)),
  },
}

function responder(res, status, corpo) {
  res.writeHead(status, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(corpo))
}

async function lerCorpo(req) {
  let dados = ''
  for await (const parte of req.setEncoding('utf8')) {
    dados += parte
    if (dados.length > LIMITE) throw new Error('Corpo grande demais.')
  }
  return JSON.parse(dados)
}

createServer(async (req, res) => {
  const rota = req.method === 'POST' && ROTAS[req.url]
  if (!rota) return responder(res, 404, { detail: 'Rota não encontrada.' })
  // exigir JSON impede que um site aberto no navegador dispare chamadas para cá
  if (!req.headers['content-type']?.startsWith('application/json')) {
    return responder(res, 415, { detail: 'Envie JSON.' })
  }
  let corpo
  try {
    corpo = await lerCorpo(req)
  } catch {
    return responder(res, 400, { detail: 'JSON inválido.' })
  }
  if (!corpo || !rota.valido(corpo)) return responder(res, 400, { detail: 'Dados incompletos.' })

  try {
    responder(res, 200, (await rota.executar(corpo)) ?? {})
  } catch (erro) {
    console.error(`${req.url}: ${erro.message}`)
    responder(res, 502, { detail: erro.message })
  }
}).listen(config.porta, config.host, () => {
  console.log(`RAG ouvindo em http://${config.host}:${config.porta}`)
  console.log('Preparando a base (na primeira vez, baixa o modelo de embeddings)...')
  // a indexação entra na fila de escrita: pedidos que chegarem agora esperam por ela
  reindexarTudo().then(
    (total) => console.log(`Base pronta: ${total} chunk(s).`),
    (erro) => console.error(`Falha ao preparar a base: ${erro.message}`),
  )
})

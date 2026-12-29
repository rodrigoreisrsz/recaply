import * as lancedb from '@lancedb/lancedb'
import { config } from './config.js'
import { gerarEmbeddings } from './embeddings.js'

// Os topK chunks mais parecidos, entre as referências comuns e os documentos do usuário.
// `ignorar` tira um documento do resultado (o que já foi enviado inteiro ao modelo).
export async function buscar(pergunta, usuario = '', ignorar = '') {
  if (!/^\d*$/.test(usuario)) throw new Error('Usuário inválido.')
  const banco = await lancedb.connect(config.pastaBanco)
  if (!(await banco.tableNames()).includes(config.tabela)) return []

  const tabela = await banco.openTable(config.tabela)
  const [vetor] = await gerarEmbeddings([pergunta])
  let filtro = usuario ? `(usuario = '' OR usuario = '${usuario}')` : `usuario = ''`
  if (ignorar) filtro += ` AND caminho != '${ignorar}'`
  return tabela.search(vetor).distanceType('cosine').where(filtro).limit(config.topK).toArray()
}

// Tudo que escreve no banco vetorial: indexação completa e atualização de um documento
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { basename, dirname, extname, join, relative } from 'node:path'
import * as lancedb from '@lancedb/lancedb'
import { extractText, getDocumentProxy } from 'unpdf'
import { dividir } from './chunks.js'
import { config } from './config.js'
import { gerarEmbeddings } from './embeddings.js'

const LOTE = 32

const lerTexto = (caminho) => readFile(caminho, 'utf8')

async function lerPdf(caminho) {
  const pdf = await getDocumentProxy(new Uint8Array(await readFile(caminho)), { verbosity: 0 })
  const { text } = await extractText(pdf, { mergePages: true })
  return text
}

const LEITORES = { '.md': lerTexto, '.txt': lerTexto, '.pdf': lerPdf }

// docs/usuarios/<id>/... é privado daquele usuário; o resto ('') vale para todos
const donoDe = (caminho) => caminho.match(/^usuarios\/(\d+)\//)?.[1] ?? ''

export const caminhoDoResumo = (usuario, resumoId) => `usuarios/${usuario}/resumo-${resumoId}.md`

function montarLinhas(caminho, texto) {
  const usuario = donoDe(caminho)
  // nas fontes, um resumo do app aparece pelo título e não pelo nome do arquivo
  const titulo = usuario && texto.match(/^# (.+)$/m)?.[1]
  return dividir(texto, config.tamanhoChunk, config.overlap).map((conteudo, indice) => ({
    arquivo: basename(caminho),
    caminho,
    nome: titulo || caminho,
    usuario,
    indice,
    texto: conteudo,
  }))
}

async function vetorizar(linhas) {
  for (let i = 0; i < linhas.length; i += LOTE) {
    const lote = linhas.slice(i, i + LOTE)
    const vetores = await gerarEmbeddings(lote.map((l) => l.texto))
    lote.forEach((l, j) => (l.vector = vetores[j]))
  }
  return linhas
}

const conectar = () => lancedb.connect(config.pastaBanco)
const existeTabela = async (banco) => (await banco.tableNames()).includes(config.tabela)

// uma escrita por vez, para duas atualizações não se atropelarem
let fila = Promise.resolve()
function emFila(tarefa) {
  const resultado = fila.then(tarefa)
  fila = resultado.catch(() => {})
  return resultado
}

// Refaz o índice do zero a partir de ./docs: não duplica e some o que foi apagado
export const reindexarTudo = (aoLer = () => {}) => emFila(async () => {
  await mkdir(config.pastaDocs, { recursive: true })
  const entradas = await readdir(config.pastaDocs, { recursive: true, withFileTypes: true })
  const linhas = []

  for (const entrada of entradas) {
    const leitor = LEITORES[extname(entrada.name).toLowerCase()]
    if (!entrada.isFile() || !leitor) continue

    const completo = join(entrada.parentPath, entrada.name)
    const caminho = relative(config.pastaDocs, completo).replaceAll('\\', '/')
    try {
      const novas = montarLinhas(caminho, await leitor(completo))
      aoLer(caminho, novas.length)
      linhas.push(...novas)
    } catch (erro) {
      // um arquivo quebrado não derruba a indexação dos outros
      console.warn(`! ${caminho}: não consegui ler (${erro.message})`)
    }
  }

  const banco = await conectar()
  if (linhas.length) {
    await banco.createTable(config.tabela, await vetorizar(linhas), { mode: 'overwrite' })
  } else if (await existeTabela(banco)) {
    await banco.dropTable(config.tabela)
  }
  return linhas.length
})

// troca no índice só os chunks deste documento
async function substituir(caminho, linhas) {
  const banco = await conectar()
  if (await existeTabela(banco)) {
    const tabela = await banco.openTable(config.tabela)
    await tabela.delete(`caminho = '${caminho}'`)
    if (linhas.length) await tabela.add(linhas)
  } else if (linhas.length) {
    await banco.createTable(config.tabela, linhas)
  }
}

// Um documento por resumo do app: o texto do resumo e as anotações de cada revisão
export const salvarResumo = ({ usuario, resumoId, titulo, conteudo, anotacoes }) => emFila(async () => {
  const caminho = caminhoDoResumo(usuario, resumoId)
  const notas = anotacoes.map((a) => `- ${a.data}: ${a.texto}`).join('\n')
  const texto = `# ${titulo.replaceAll('\n', ' ')}\n\n## Resumo\n${conteudo}\n`
    + (notas ? `\n## Anotações de revisão (escritas de memória, podem conter erros)\n${notas}\n` : '')
  const arquivo = join(config.pastaDocs, caminho)

  // nada mudou: não gasta tempo gerando os mesmos vetores
  if ((await readFile(arquivo, 'utf8').catch(() => null)) === texto) return
  const linhas = await vetorizar(montarLinhas(caminho, texto))
  await substituir(caminho, linhas)
  // o arquivo é gravado por último: se o índice falhar, a próxima chamada tenta de novo
  await mkdir(dirname(arquivo), { recursive: true })
  await writeFile(arquivo, texto, 'utf8')
})

export const removerResumo = ({ usuario, resumoId }) => emFila(async () => {
  const caminho = caminhoDoResumo(usuario, resumoId)
  await substituir(caminho, [])
  await rm(join(config.pastaDocs, caminho), { force: true })
})

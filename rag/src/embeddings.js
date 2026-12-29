import { env, pipeline } from '@huggingface/transformers'
import { config } from './config.js'

// o modelo é baixado uma vez e fica em rag/.models; depois roda offline
env.cacheDir = config.pastaModelos

let extrator

// Recebe uma lista de textos e devolve um vetor para cada um
export async function gerarEmbeddings(textos) {
  extrator ??= await pipeline('feature-extraction', config.modeloEmbedding, { dtype: 'q8' })
  const saida = await extrator(textos, { pooling: 'mean', normalize: true })
  return saida.tolist()
}

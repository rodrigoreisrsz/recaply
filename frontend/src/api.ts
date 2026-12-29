export type Situacao = 'AGENDADA' | 'PARA_HOJE' | 'ATRASADA' | 'CONCLUIDA'

export interface Resumo {
  resumo_id: number
  titulo: string
  conteudo: string
  dataDeCriacao: string
  intervaloEmDias: number
  totalDeRevisoes: number
  revisoesFeitas: number
  proximaRevisao: string | null
  situacao: Situacao
}

export type ResumoDados = Pick<Resumo, 'titulo' | 'conteudo' | 'intervaloEmDias' | 'totalDeRevisoes'>

export interface Revisao {
  revisao_id: number
  dataRevisao: string
  anotacao: string
}

export interface Avaliacao {
  resultado: 'CORRETA' | 'PARCIAL' | 'INCORRETA'
  comentario: string
  fontes: string[]
}

export interface DiaContribuicao {
  data: string
  total: number
  resumos: number
  revisoes: number
}

export interface Contribuicoes {
  inicio: string
  fim: string
  total: number
  /** só os dias em que houve atividade */
  dias: DiaContribuicao[]
}

export interface Sessao {
  user_id: number
  name: string
  email: string
  token: string
}

const CHAVE = 'recaply.sessao'
export const SESSAO_EXPIRADA = 'recaply:sessao-expirada'

export function lerSessao(): Sessao | null {
  try {
    return JSON.parse(localStorage.getItem(CHAVE) ?? 'null')
  } catch {
    return null
  }
}

export const guardarSessao = (s: Sessao) => localStorage.setItem(CHAVE, JSON.stringify(s))
export const apagarSessao = () => localStorage.removeItem(CHAVE)

export class ApiError extends Error {
  status: number
  /** erros de validação por campo (400 do Spring) */
  campos: Record<string, string>

  constructor(status: number, message: string, campos: Record<string, string> = {}) {
    super(message)
    this.status = status
    this.campos = campos
  }
}

interface CorpoDeErro {
  field: string | null
  detail: string
}

async function chamar<T>(caminho: string, metodo = 'GET', corpo?: unknown, publica = false): Promise<T> {
  const headers: Record<string, string> = {}
  const token = publica ? null : lerSessao()?.token
  if (token) headers.Authorization = `Bearer ${token}`
  if (corpo !== undefined) headers['Content-Type'] = 'application/json'

  let resposta: Response
  try {
    resposta = await fetch(`/api${caminho}`, {
      method: metodo,
      headers,
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    })
  } catch {
    throw new ApiError(0, 'Não foi possível falar com o servidor.')
  }

  if (resposta.status === 401 && !publica) {
    apagarSessao()
    window.dispatchEvent(new Event(SESSAO_EXPIRADA))
    throw new ApiError(401, 'Sua sessão expirou. Entre de novo.')
  }

  const texto = await resposta.text()
  let dados: unknown = null
  try {
    dados = texto ? JSON.parse(texto) : null
  } catch {
    // resposta que não é JSON (ex.: proxy sem a API no ar)
  }

  if (!resposta.ok) {
    if (Array.isArray(dados)) {
      const erros = dados as CorpoDeErro[]
      const campos = Object.fromEntries(erros.map((e) => [e.field ?? '', e.detail]))
      throw new ApiError(resposta.status, erros.map((e) => e.detail).join(' '), campos)
    }
    const detalhe = (dados as CorpoDeErro | null)?.detail
    throw new ApiError(
      resposta.status,
      detalhe ?? (resposta.status >= 500 ? 'O servidor não respondeu. A API está no ar?' : 'Não deu certo. Tente de novo.'),
    )
  }
  return dados as T
}

export const api = {
  entrar: (email: string, password: string) =>
    chamar<Sessao>('/login', 'POST', { email, password }, true),
  cadastrar: (name: string, email: string, password: string) =>
    chamar<unknown>('/register', 'POST', { name, email, password }, true),

  contribuicoes: () => chamar<Contribuicoes>('/contribuicoes'),

  listarResumos: (busca = '') =>
    chamar<Resumo[]>(`/resumos${busca ? `?busca=${encodeURIComponent(busca)}` : ''}`),
  criarResumo: (dados: ResumoDados) => chamar<Resumo>('/resumos/create', 'POST', dados),
  atualizarResumo: (id: number, dados: ResumoDados) => chamar<Resumo>(`/resumos/${id}`, 'PUT', dados),
  apagarResumo: (id: number) => chamar<null>(`/resumos/${id}`, 'DELETE'),

  listarRevisoes: (resumoId: number) => chamar<Revisao[]>(`/revisoes?resumoId=${resumoId}`),
  criarRevisao: (resumoId: number, anotacao: string) =>
    chamar<Revisao>('/revisoes/create', 'POST', { resumoId, anotacao }),
  apagarRevisao: (id: number) => chamar<null>(`/revisoes/${id}`, 'DELETE'),

  gerarQuestionario: (resumoId: number) =>
    chamar<{ perguntas: string[] }>('/questionarios', 'POST', { resumoId }),
  avaliarResposta: (resumoId: number, pergunta: string, resposta: string) =>
    chamar<Avaliacao>('/questionarios/avaliar', 'POST', { resumoId, pergunta, resposta }),
}

export const mensagem = (e: unknown) => (e instanceof Error ? e.message : 'Algo deu errado.')

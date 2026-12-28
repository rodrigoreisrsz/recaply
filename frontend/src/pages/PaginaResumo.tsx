import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api, mensagem, type Resumo, type ResumoDados, type Revisao } from '../api'
import FormResumo from '../components/FormResumo'
import Modal from '../components/Modal'
import { diasAte, hoje, lerData, pendente, porExtenso, somarDias } from '../datas'

export default function PaginaResumo({ id, aoSair }: { id: number; aoSair: () => void }) {
  const estado = useLocation().state as { revisar?: boolean } | null
  const navigate = useNavigate()
  const [resumos, setResumos] = useState<Resumo[] | null>(null)
  const [revisoes, setRevisoes] = useState<Revisao[]>([])
  const [erro, setErro] = useState('')
  const [editando, setEditando] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [confirmando, setConfirmando] = useState<'apagar' | 'desfazer' | null>(null)

  // a API não tem GET /resumos/{id}: o resumo vem da lista, que também monta a barra lateral
  const carregar = useCallback(async () => {
    const lista = await api.listarResumos()
    setRevisoes(lista.some((r) => r.resumo_id === id) ? await api.listarRevisoes(id) : [])
    setResumos(lista)
  }, [id])

  useEffect(() => {
    carregar().catch((e) => setErro(mensagem(e)))
  }, [carregar])

  async function executar(acao: () => Promise<unknown>) {
    setOcupado(true)
    setErro('')
    try {
      await acao()
      await carregar()
      return true
    } catch (e) {
      setErro(mensagem(e))
      return false
    } finally {
      setOcupado(false)
    }
  }

  const resumo = resumos?.find((r) => r.resumo_id === id)
  const dados = (r: Resumo): ResumoDados => ({
    titulo: r.titulo,
    conteudo: r.conteudo,
    intervaloEmDias: r.intervaloEmDias,
    totalDeRevisoes: r.totalDeRevisoes,
  })
  const ajustar = (r: Resumo, mudanca: Partial<ResumoDados>) =>
    executar(() => api.atualizarResumo(id, { ...dados(r), ...mudanca }))

  async function apagar() {
    setOcupado(true)
    try {
      await api.apagarResumo(id)
      navigate('/')
    } catch (e) {
      setConfirmando(null)
      setErro(mensagem(e))
      setOcupado(false)
    }
  }

  async function desfazer(revisaoId: number) {
    await executar(() => api.apagarRevisao(revisaoId))
    setConfirmando(null)
  }

  const ultimaRevisao = revisoes.at(-1)

  return (
    <div className="flex min-h-screen flex-wrap bg-white leading-normal">
      <BarraLateral resumos={resumos ?? []} atual={id} aoSair={aoSair} />

      <main className="min-w-0 flex-[999_1_520px] px-[clamp(20px,5vw,72px)] pt-14 pb-20">
        <article className="mx-auto flex max-w-[680px] flex-col gap-5">
          {/* falha ao abrir a página fica no lugar do conteúdo; falha de uma ação abre um modal */}
          {erro && !resumos && <p role="alert" className="text-perigo">{erro}</p>}
          {!resumos && !erro && <p className="text-suave">Carregando…</p>}
          {resumos && !resumo && (
            <p className="text-suave">Resumo não encontrado. <Link to="/" className="underline">Voltar à biblioteca</Link></p>
          )}

          {resumo && editando && (
            <FormResumo inicial={dados(resumo)} rotuloSalvar="Salvar" minimoRevisoes={Math.max(1, resumo.revisoesFeitas)}
              cancelar={() => setEditando(false)}
              salvar={async (d) => {
                await api.atualizarResumo(id, d)
                await carregar()
                setEditando(false)
              }} />
          )}

          {resumo && !editando && (
            <>
              <h1 className="text-[clamp(34px,4vw,48px)] leading-[1.05] font-bold tracking-[-1.4px] break-words">{resumo.titulo}</h1>
              <dl className="mt-1 mb-3 grid grid-cols-[minmax(110px,160px)_minmax(0,1fr)] items-center gap-x-4 gap-y-1 text-[15px]">
                <dt className="text-suave">Criado em</dt>
                <dd className="flex min-h-9 items-center">{porExtenso(lerData(resumo.dataDeCriacao), true)}</dd>
                <dt className="text-suave">Intervalo</dt>
                <dd>
                  <Passo nome="intervalo" valor={`${resumo.intervaloEmDias} ${resumo.intervaloEmDias === 1 ? 'dia' : 'dias'}`}
                    menos={resumo.intervaloEmDias > 1 && !ocupado} mais={resumo.intervaloEmDias < 365 && !ocupado}
                    aoMudar={(d) => ajustar(resumo, { intervaloEmDias: resumo.intervaloEmDias + d })} />
                </dd>
                <dt className="text-suave">Total de revisões</dt>
                <dd>
                  <Passo nome="total de revisões" valor={String(resumo.totalDeRevisoes)}
                    menos={resumo.totalDeRevisoes > Math.max(1, resumo.revisoesFeitas) && !ocupado}
                    mais={resumo.totalDeRevisoes < 12 && !ocupado}
                    aoMudar={(d) => ajustar(resumo, { totalDeRevisoes: resumo.totalDeRevisoes + d })} />
                </dd>
              </dl>
              <p className="break-words whitespace-pre-wrap">{resumo.conteudo}</p>
              <div className="mt-6 flex gap-3">
                <button className="btn-sec !h-10" onClick={() => setEditando(true)}>Editar</button>
                <button className="h-10 px-3 font-medium text-perigo hover:underline" disabled={ocupado} onClick={() => setConfirmando('apagar')}>
                  Apagar resumo
                </button>
              </div>
            </>
          )}
        </article>
      </main>

      {resumo && (
        <aside aria-label="Revisões" className="max-w-full flex-[1_0_320px] p-6">
          <Sequencia resumo={resumo} revisoes={revisoes} ocupado={ocupado} abrir={!!estado?.revisar}
            registrar={(anotacao) => executar(() => api.criarRevisao(id, anotacao))}
            pedirDesfazer={() => setConfirmando('desfazer')} />
        </aside>
      )}

      {resumo && confirmando === 'apagar' && (
        <Modal titulo="Apagar resumo?" ocupado={ocupado} fechar={() => setConfirmando(null)}
          confirmar={{ rotulo: 'Apagar resumo', acao: () => void apagar(), perigo: true }}>
          “{resumo.titulo}” e todas as revisões dele serão apagados. Não dá para desfazer.
        </Modal>
      )}
      {confirmando === 'desfazer' && ultimaRevisao && (
        <Modal titulo="Desfazer revisão?" ocupado={ocupado} fechar={() => setConfirmando(null)}
          confirmar={{ rotulo: 'Desfazer revisão', acao: () => void desfazer(ultimaRevisao.revisao_id), perigo: true }}>
          A revisão de hoje e a anotação dela serão apagadas.
        </Modal>
      )}
      {erro && resumos && (
        <Modal titulo="Não deu certo" fechar={() => setErro('')}>{erro}</Modal>
      )}
    </div>
  )
}

function Passo({ nome, valor, menos, mais, aoMudar }: {
  nome: string
  valor: string
  menos: boolean
  mais: boolean
  aoMudar: (delta: number) => void
}) {
  const botao = 'size-9 rounded-md bg-papel text-lg enabled:hover:bg-nevoa'
  return (
    <span className="flex items-center gap-1">
      <button className={botao} aria-label={`Diminuir ${nome}`} disabled={!menos} onClick={() => aoMudar(-1)}>−</button>
      <span className="min-w-[76px] text-center">{valor}</span>
      <button className={botao} aria-label={`Aumentar ${nome}`} disabled={!mais} onClick={() => aoMudar(1)}>+</button>
    </span>
  )
}

interface Etapa {
  chave: string
  data: Date
  nota: string
  tipo: 'feita' | 'atrasada' | 'proxima' | 'futura'
}

function etapas(resumo: Resumo, revisoes: Revisao[]): Etapa[] {
  const feitas: Etapa[] = revisoes.map((r) => ({
    chave: `r${r.revisao_id}`,
    data: lerData(r.dataRevisao),
    nota: r.anotacao,
    tipo: 'feita',
  }))
  if (!resumo.proximaRevisao) return feitas

  // a API só informa a próxima; as seguintes são uma projeção a partir dela
  const proxima = lerData(resumo.proximaRevisao)
  const base = proxima < hoje() ? hoje() : proxima
  const faltam = resumo.totalDeRevisoes - revisoes.length
  const futuras = Array.from({ length: Math.max(0, faltam) }, (_, k): Etapa => {
    const data = k === 0 ? proxima : somarDias(base, k * resumo.intervaloEmDias)
    const atrasada = diasAte(data) < 0
    return {
      chave: `f${k}`,
      data,
      nota: atrasada ? 'Atrasada' : k === 1 && diasAte(proxima) < 0 ? 'Se você revisar hoje' : '',
      tipo: atrasada ? 'atrasada' : k === 0 ? 'proxima' : 'futura',
    }
  })
  return [...feitas, ...futuras]
}

const PONTO: Record<Etapa['tipo'], string> = {
  feita: 'border-black bg-black',
  atrasada: 'border-red-600 bg-red-600',
  proxima: 'border-azul bg-white',
  futura: 'border-[#c9c4be] bg-white',
}

function titulo(r: Resumo): string {
  if (!r.proximaRevisao) return 'Sequência concluída'
  const data = lerData(r.proximaRevisao)
  const dias = diasAte(data)
  if (dias < 0) return `Atrasada há ${-dias} ${dias === -1 ? 'dia' : 'dias'}`
  return dias === 0 ? 'Revisar hoje' : `Próxima em ${porExtenso(data)}`
}

function Sequencia({ resumo, revisoes, ocupado, abrir, registrar, pedirDesfazer }: {
  resumo: Resumo
  revisoes: Revisao[]
  ocupado: boolean
  abrir: boolean
  registrar: (anotacao: string) => Promise<boolean>
  pedirDesfazer: () => void
}) {
  const [escrevendo, setEscrevendo] = useState(abrir)
  const [anotacao, setAnotacao] = useState('')
  const lista = etapas(resumo, revisoes)
  const ultima = revisoes.at(-1)
  // só oferece desfazer o que foi registrado hoje, para não apagar histórico por engano
  const deHoje = ultima && diasAte(lerData(ultima.dataRevisao)) === 0 ? ultima : null
  const pode = resumo.situacao !== 'CONCLUIDA'

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!anotacao.trim()) return
    if (await registrar(anotacao.trim())) {
      setEscrevendo(false)
      setAnotacao('')
    }
  }

  return (
    <section className="flex flex-col gap-[18px] rounded-xl border border-black/10 p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-[22px] leading-[1.27] font-bold tracking-[-0.25px]">{titulo(resumo)}</h2>
        <span className="text-[15px] text-suave">{resumo.revisoesFeitas} de {resumo.totalDeRevisoes} revisões feitas</span>
      </div>
      <ol className="flex flex-col">
        {lista.map((p, i) => (
          <li key={p.chave} className="flex gap-3.5">
            <span aria-hidden="true" className="flex flex-col items-center">
              <span className={`mt-1 size-3.5 rounded-full border-2 ${PONTO[p.tipo]}`} />
              {i < lista.length - 1 && <span className={`min-h-3 w-0.5 flex-1 ${p.tipo === 'feita' ? 'bg-black' : 'bg-pedra'}`} />}
            </span>
            <span className={`min-w-0 pb-3.5 text-[15px] ${p.tipo === 'futura' ? 'text-suave' : p.tipo === 'feita' ? 'font-medium' : 'font-semibold'}`}>
              {porExtenso(p.data)}
              {p.nota && <span className="block text-sm font-normal break-words text-suave">{p.nota}</span>}
            </span>
          </li>
        ))}
      </ol>

      {pode && !escrevendo && (
        <button className="btn-pri" onClick={() => setEscrevendo(true)}>Revisar agora</button>
      )}
      {pode && escrevendo && (
        <form onSubmit={enviar} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5 font-medium">
            O que você lembrou?
            <textarea className="campo resize-y" rows={4} maxLength={600} required autoFocus value={anotacao} onChange={(e) => setAnotacao(e.target.value)} />
          </label>
          <button type="submit" className="btn-pri" disabled={ocupado || !anotacao.trim()}>Registrar revisão</button>
          <button type="button" className="btn-sec" onClick={() => setEscrevendo(false)}>Cancelar</button>
        </form>
      )}
      {deHoje && (
        <button className="btn-sec" disabled={ocupado} onClick={pedirDesfazer}>Desfazer revisão</button>
      )}
    </section>
  )
}

function BarraLateral({ resumos, atual, aoSair }: { resumos: Resumo[]; atual: number; aoSair: () => void }) {
  const fila = resumos.filter(pendente)
  const item = 'flex min-h-9 items-center gap-2.5 rounded-md px-2 py-1.5 text-left hover:bg-nevoa hover:text-tinta'
  const cor = (r: Resumo) =>
    r.situacao === 'ATRASADA' ? 'bg-red-600'
      : r.situacao === 'PARA_HOJE' ? 'bg-ambar'
        : r.situacao === 'CONCLUIDA' ? 'bg-[#8f8a85]' : 'bg-azul'

  return (
    <nav aria-label="Resumos" className="flex max-w-full flex-[1_0_248px] flex-col gap-[18px] border-r border-[#f3f3f3] bg-papel px-3 py-5 text-[15px]">
      <Link to="/" className="px-2 text-lg font-bold tracking-[-0.25px]">Recaply</Link>
      <div className="flex flex-col gap-0.5">
        <Link to="/" state={{ buscar: true }} className={item}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" />
          </svg>
          Buscar
        </Link>
        {/* a lista vem ordenada por urgência, então o primeiro pendente é o mais atrasado */}
        <Link to={fila[0] ? `/resumos/${fila[0].resumo_id}` : '/'} state={{ revisar: !!fila[0] }} className={item}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="4" y="5" width="16" height="15" rx="2" />
            <path d="M4 10h16M9 3v4M15 3v4" />
          </svg>
          <span className="flex-1">Revisar hoje</span>
          <span className="h-[22px] min-w-[22px] rounded-full bg-ambar text-center text-[13px] leading-[22px] font-semibold text-black">{fila.length}</span>
        </Link>
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="px-2 py-1 text-[13px] font-medium text-suave">Seus resumos</span>
        {resumos.map((r) => (
          <Link key={r.resumo_id} to={`/resumos/${r.resumo_id}`} aria-current={r.resumo_id === atual ? 'page' : undefined}
            className={`${item} !min-h-[34px] !py-[5px] ${r.resumo_id === atual ? 'bg-nevoa font-semibold' : ''}`}>
            <span aria-hidden="true" className={`size-2 flex-none rounded-full ${cor(r)}`} />
            <span className="truncate">{r.titulo}</span>
          </Link>
        ))}
      </div>
      <Link to="/" state={{ novo: true }} className="btn-sec mt-auto !h-9">Novo resumo</Link>
      <button className="font-medium text-suave hover:text-tinta" onClick={aoSair}>Sair</button>
    </nav>
  )
}

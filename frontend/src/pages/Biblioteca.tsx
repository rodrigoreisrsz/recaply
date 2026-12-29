import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api, mensagem, type Resumo } from '../api'
import Configuracoes from '../components/Configuracoes'
import Contribuicoes from '../components/Contribuicoes'
import FormResumo from '../components/FormResumo'
import { lerData, pendente, porExtenso, quando } from '../datas'

const ABAS = [
  ['fila', 'A revisar', (r: Resumo) => r.situacao !== 'CONCLUIDA'],
  ['todas', 'Todos', () => true],
  ['ok', 'Concluídos', (r: Resumo) => r.situacao === 'CONCLUIDA'],
] as const

type Aba = (typeof ABAS)[number][0]

const CHIP: Record<Resumo['situacao'], string> = {
  ATRASADA: 'bg-[#fde8e6] text-[#a11717] dark:bg-[#4a1d1d] dark:text-[#fca5a5]',
  PARA_HOJE: 'bg-[#ffe9bd] text-[#5c3d00] dark:bg-[#453410] dark:text-[#ffd98a]',
  AGENDADA: '-ml-2.5 text-tinta',
  CONCLUIDA: '-ml-2.5 text-suave',
}

export default function Biblioteca({ aoSair }: { aoSair: () => void }) {
  const estado = useLocation().state as { novo?: boolean; buscar?: boolean } | null
  const navigate = useNavigate()
  const [todos, setTodos] = useState<Resumo[] | null>(null)
  const [achados, setAchados] = useState<Resumo[] | null>(null)
  const [busca, setBusca] = useState('')
  const [aba, setAba] = useState<Aba>('fila')
  const [limite, setLimite] = useState(9)
  const [novo, setNovo] = useState(!!estado?.novo)
  const [erro, setErro] = useState('')
  const campoBusca = useRef<HTMLInputElement>(null)

  const carregar = useCallback(async () => {
    setErro('')
    try {
      setTodos(await api.listarResumos())
    } catch (e) {
      setErro(mensagem(e))
    }
  }, [])

  useEffect(() => { void carregar() }, [carregar])
  useEffect(() => { if (estado?.buscar) campoBusca.current?.focus() }, [estado])

  // a busca é feita pela API (título e conteúdo, sem diferenciar acentos)
  useEffect(() => {
    const termo = busca.trim()
    setAchados(null)
    if (!termo) return
    let valida = true
    const espera = setTimeout(() => {
      api.listarResumos(termo).then(
        (lista) => valida && setAchados(lista),
        (e) => valida && setErro(mensagem(e)),
      )
    }, 250)
    return () => {
      valida = false
      clearTimeout(espera)
    }
  }, [busca])

  const base = busca.trim() ? achados : todos
  const filtro = ABAS.find(([k]) => k === aba)![2]
  const lista = (base ?? []).filter(filtro)
  const pendentes = (todos ?? []).filter(pendente).length

  return (
    <div className="min-h-screen bg-white">
      <header className="mx-auto flex max-w-[1252px] flex-wrap items-center gap-x-6 gap-y-4 px-6 py-5">
        <span className="text-lg font-bold tracking-[-0.25px]">Recaply</span>
        <label className="mx-auto flex h-11 max-w-[520px] flex-[1_1_260px] items-center gap-2.5 rounded-lg border border-linha px-3.5 text-suave">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" />
          </svg>
          <input ref={campoBusca} value={busca} onChange={(e) => { setBusca(e.target.value); setLimite(9) }}
            aria-label="Buscar por título ou palavra do conteúdo" placeholder="Buscar por título ou palavra do conteúdo"
            className="min-w-0 flex-1 bg-transparent text-tinta outline-offset-8" />
        </label>
        <button className="btn-pri" onClick={() => setNovo(true)}>Novo resumo</button>
        <Configuracoes className="h-11 px-1 font-medium text-suave hover:text-tinta" />
        <button className="h-11 px-1 font-medium text-suave hover:text-tinta" onClick={aoSair}>Sair</button>
      </header>

      <main className="mx-auto flex max-w-[1252px] flex-col gap-10 px-6 pt-10 pb-20">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h1 className="text-[clamp(38px,4.5vw,54px)] leading-[1.04] font-bold tracking-[-1.88px]">Biblioteca</h1>
          {todos && (
            <p className="mb-1.5 text-suave">
              {todos.length} {todos.length === 1 ? 'resumo guardado' : 'resumos guardados'}, {pendentes} esperando revisão
            </p>
          )}
        </div>

        {novo && (
          <FormResumo rotuloSalvar="Guardar resumo" cancelar={() => setNovo(false)}
            salvar={async (dados) => {
              await api.criarResumo(dados)
              setNovo(false)
              setBusca('')
              setAba('todas')
              await carregar()
            }} />
        )}

        {erro && (
          <p role="alert" className="text-perigo">
            {erro} <button className="font-semibold underline" onClick={() => void carregar()}>Tentar de novo</button>
          </p>
        )}

        {todos && <Contribuicoes versao={todos} />}

        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-1">
            {ABAS.map(([k, nome, f]) => (
              <button key={k} aria-pressed={aba === k} onClick={() => { setAba(k); setLimite(9) }}
                className={`h-10 rounded-full px-3.5 text-[15px] font-medium ${aba === k ? 'bg-nevoa' : ''}`}>
                {nome} <span className="text-suave">{(base ?? []).filter(f).length}</span>
              </button>
            ))}
            <span className="flex-1" />
            {aba !== 'ok' && <span className="text-sm text-suave">Mais urgentes primeiro</span>}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-separate border-spacing-0 text-[15px]">
              <thead>
                <tr className="text-left text-sm text-suave *:border-b *:border-linha *:px-3 *:py-2.5 *:font-medium">
                  <th scope="col" className="w-[38%]">Resumo</th>
                  <th scope="col" className="w-[15%]">Criado em</th>
                  <th scope="col" className="w-[17%]">Revisões</th>
                  <th scope="col" className="w-[18%]">Próxima revisão</th>
                  <th scope="col" className="w-[12%] !text-right">Ação</th>
                </tr>
              </thead>
              <tbody>
                {lista.slice(0, limite).map((r) => (
                  <tr key={r.resumo_id} className="hover:bg-papel *:border-b *:border-linha-suave *:px-3 *:py-2.5 last:*:border-b-0">
                    <th scope="row" className="h-9 text-left font-semibold">
                      <Link to={`/resumos/${r.resumo_id}`} className="hover:text-azul">{r.titulo}</Link>
                    </th>
                    <td className="text-suave">{porExtenso(lerData(r.dataDeCriacao))}</td>
                    <td>
                      <span className="flex items-center gap-1">
                        {Array.from({ length: Math.min(r.totalDeRevisoes, 12) }, (_, k) => (
                          <span key={k} aria-hidden="true"
                            className={`size-[11px] rounded-full border-[1.5px] ${k < r.revisoesFeitas ? 'border-tinta bg-tinta' : 'border-[#a39e98]'}`} />
                        ))}
                        <span className="ml-1.5 text-sm whitespace-nowrap text-suave tabular-nums">
                          {r.revisoesFeitas} de {r.totalDeRevisoes}
                        </span>
                      </span>
                    </td>
                    <td>
                      <span className={`inline-block rounded-md px-2.5 py-[3px] font-medium ${CHIP[r.situacao]}`}>{quando(r)}</span>
                    </td>
                    <td className="!py-1.5 text-right">
                      {r.situacao !== 'CONCLUIDA' && (
                        <button aria-label={`Revisar ${r.titulo}`}
                          onClick={() => navigate(`/resumos/${r.resumo_id}/revisar`)}
                          className={`h-9 rounded-full px-4 font-medium ${pendente(r) ? 'bg-black text-white hover:bg-forte-hover' : 'bg-nevoa hover:bg-pedra'}`}>
                          Revisar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!base && !erro && <p className="my-6 text-center text-suave">Carregando…</p>}
          {base && !lista.length && (
            <p className="my-6 text-center text-suave">
              {todos?.length === 0
                ? 'Sua biblioteca está vazia. Crie o primeiro resumo.'
                : 'Nenhum resumo com esse filtro. Tente outra palavra ou outra aba.'}
            </p>
          )}
          {lista.length > limite && (
            <button className="btn-sec mt-2 !h-10 self-center" onClick={() => setLimite(limite + 12)}>Mostrar mais</button>
          )}
        </section>
      </main>
    </div>
  )
}

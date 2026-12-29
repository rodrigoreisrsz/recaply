import { useEffect, useState, type MouseEvent } from 'react'
import { api, mensagem, type Contribuicoes as Dados, type DiaContribuicao } from '../api'
import { lerData, porExtenso, somarDias } from '../datas'

// um só matiz, do claro ao escuro: quanto mais atividade no dia, mais escuro
// no tema escuro a escala se inverte: mais atividade, mais claro
const TONS = ['bg-nevoa', 'bg-[#b7d5f6] dark:bg-[#0d3d75]', 'bg-[#6da7e8] dark:bg-[#256abf]', 'bg-[#256abf] dark:bg-[#6da7e8]', 'bg-[#0d3d75] dark:bg-[#b7d5f6]']
const nivel = (total: number) => Math.min(total, TONS.length - 1)

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`

function descrever(d: DiaContribuicao) {
  if (!d.total) return 'Nenhuma atividade'
  return `${plural(d.resumos, 'resumo', 'resumos')}, ${plural(d.revisoes, 'revisão', 'revisões')}`
}

/** um item por dia do período, agrupados em semanas que começam no domingo */
function montarSemanas({ inicio, fim, dias }: Dados) {
  const porData = new Map(dias.map((d) => [d.data, d]))
  const primeiro = lerData(inicio)
  const ultimo = lerData(fim)
  const semanas: (DiaContribuicao | null)[][] = []
  // começa no domingo anterior; os dias fora do período ficam vazios (null)
  for (let data = somarDias(primeiro, -primeiro.getDay()); data <= ultimo; data = somarDias(data, 1)) {
    if (data.getDay() === 0) semanas.push([])
    const iso = [data.getFullYear(), data.getMonth() + 1, data.getDate()]
      .map((n) => String(n).padStart(2, '0'))
      .join('-')
    semanas.at(-1)!.push(data < primeiro ? null : (porData.get(iso) ?? { data: iso, total: 0, resumos: 0, revisoes: 0 }))
  }
  return semanas
}

/** nome do mês em cima da semana em que ele começa */
function rotuloDoMes(semana: (DiaContribuicao | null)[]) {
  const primeiroDoMes = semana.find((d) => d?.data.endsWith('-01'))
  return primeiroDoMes ? lerData(primeiroDoMes.data).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '') : ''
}

/** `versao` muda quando a biblioteca é recarregada, para o quadro acompanhar */
export default function Contribuicoes({ versao }: { versao: unknown }) {
  const [dados, setDados] = useState<Dados | null>(null)
  const [erro, setErro] = useState('')
  const [dica, setDica] = useState<{ dia: DiaContribuicao; x: number; y: number } | null>(null)

  useEffect(() => {
    let valida = true
    api.contribuicoes().then(
      (d) => {
        if (!valida) return
        setDados(d)
        setErro('')
      },
      (e) => valida && setErro(mensagem(e)),
    )
    return () => {
      valida = false
    }
  }, [versao])

  if (erro) return <p className="text-sm text-suave">Não foi possível carregar o quadro de contribuições. {erro}</p>
  if (!dados) return null

  const semanas = montarSemanas(dados)

  function mostrar(dia: DiaContribuicao, e: MouseEvent<HTMLElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    // não deixa o balão sair pelas laterais da janela
    const x = Math.min(Math.max(r.left + r.width / 2, 110), window.innerWidth - 110)
    setDica({ dia, x, y: r.top })
  }

  return (
    <section aria-labelledby="titulo-contribuicoes" className="flex flex-col gap-3 rounded-xl border border-black/10 p-6">
      <h2 id="titulo-contribuicoes" className="font-semibold">
        {plural(dados.total, 'contribuição', 'contribuições')} no último ano
      </h2>

      {/* rtl faz a rolagem começar no fim, onde estão os dias recentes (telas estreitas) */}
      <div className="overflow-x-auto [direction:rtl]" onScroll={() => setDica(null)}>
        <div aria-hidden="true" className="flex min-w-[720px] gap-[3px] [direction:ltr]" onMouseLeave={() => setDica(null)}>
          {semanas.map((semana, i) => (
            <div key={i} className="flex min-w-0 flex-1 flex-col gap-[3px]">
              <span className="h-4 text-xs whitespace-nowrap text-suave">{rotuloDoMes(semana)}</span>
              {semana.map((dia, j) =>
                dia ? (
                  <span key={dia.data} data-dia={dia.data} onMouseEnter={(e) => mostrar(dia, e)}
                    className={`aspect-square rounded-[3px] hover:ring-1 hover:ring-tinta ${TONS[nivel(dia.total)]}`} />
                ) : (
                  <span key={j} className="aspect-square" />
                ),
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3 text-sm text-suave">
        <details>
          <summary className="cursor-pointer">Ver como tabela</summary>
          {dados.dias.length ? (
            <table className="mt-2 text-left tabular-nums *:*:*:py-1 *:*:*:pr-6">
              <thead>
                <tr><th scope="col">Dia</th><th scope="col">Resumos</th><th scope="col">Revisões</th></tr>
              </thead>
              <tbody>
                {[...dados.dias].reverse().map((d) => (
                  <tr key={d.data}><td>{porExtenso(lerData(d.data), true)}</td><td>{d.resumos}</td><td>{d.revisoes}</td></tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="mt-2">Nenhuma atividade ainda.</p>
          )}
        </details>
        <span aria-hidden="true" className="flex items-center gap-1">
          Menos
          {TONS.map((tom) => <span key={tom} className={`size-3 rounded-[3px] ${tom}`} />)}
          Mais
        </span>
      </div>

      {dica && (
        <div role="tooltip" style={{ left: dica.x, top: dica.y - 8 }}
          className="pointer-events-none fixed z-10 -translate-x-1/2 -translate-y-full rounded-lg bg-tinta px-3 py-2 text-center text-sm whitespace-nowrap text-white">
          <strong className="block font-semibold">{descrever(dica.dia)}</strong>
          {porExtenso(lerData(dica.dia.data), true)}
        </div>
      )}
    </section>
  )
}

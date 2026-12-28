import { useState, type FormEvent, type ReactNode } from 'react'
import { ApiError, mensagem, type ResumoDados } from '../api'

interface Props {
  inicial?: ResumoDados
  rotuloSalvar: string
  /** não dá para pedir menos revisões do que já foram feitas */
  minimoRevisoes?: number
  salvar: (dados: ResumoDados) => Promise<void>
  cancelar: () => void
}

export default function FormResumo({ inicial, rotuloSalvar, minimoRevisoes = 1, salvar, cancelar }: Props) {
  const [titulo, setTitulo] = useState(inicial?.titulo ?? '')
  const [conteudo, setConteudo] = useState(inicial?.conteudo ?? '')
  const [intervalo, setIntervalo] = useState(String(inicial?.intervaloEmDias ?? 7))
  const [total, setTotal] = useState(String(inicial?.totalDeRevisoes ?? 5))
  const [erros, setErros] = useState<Record<string, string>>({})
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    const novos: Record<string, string> = {}
    if (titulo.trim().length < 3) novos.titulo = 'Dê um título com pelo menos 3 caracteres.'
    if (conteudo.trim().length < 10) novos.conteudo = 'Escreva pelo menos 10 caracteres.'
    setErros(novos)
    setErro('')
    if (Object.keys(novos).length) return

    setSalvando(true)
    try {
      await salvar({
        titulo: titulo.trim(),
        conteudo: conteudo.trim(),
        intervaloEmDias: Number(intervalo),
        totalDeRevisoes: Number(total),
      })
    } catch (e) {
      if (e instanceof ApiError && Object.keys(e.campos).length) setErros(e.campos)
      else setErro(mensagem(e))
      setSalvando(false)
    }
  }

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4 rounded-xl border border-black/10 p-6">
      <Rotulo texto="Título" erro={erros.titulo}>
        <input className="campo" autoFocus maxLength={100} value={titulo} onChange={(e) => setTitulo(e.target.value)} />
      </Rotulo>
      <Rotulo texto="Conteúdo" nota={`${conteudo.length}/600`} erro={erros.conteudo}>
        <textarea className="campo resize-y" rows={6} maxLength={600} value={conteudo} onChange={(e) => setConteudo(e.target.value)} />
      </Rotulo>
      <div className="flex flex-wrap items-end gap-4">
        <Rotulo texto="Revisar a cada (dias)" erro={erros.intervaloEmDias}>
          <input className="campo !w-44" type="number" min={1} max={365} value={intervalo} onChange={(e) => setIntervalo(e.target.value)}
            onBlur={() => setIntervalo(String(limitar(intervalo, 1, 365)))} />
        </Rotulo>
        <Rotulo texto="Total de revisões" erro={erros.totalDeRevisoes}>
          <input className="campo !w-44" type="number" min={minimoRevisoes} max={12} value={total} onChange={(e) => setTotal(e.target.value)}
            onBlur={() => setTotal(String(limitar(total, minimoRevisoes, 12)))} />
        </Rotulo>
        <span className="flex-1" />
        <button type="button" className="btn-sec" onClick={cancelar}>Cancelar</button>
        <button type="submit" className="btn-pri" disabled={salvando}>{salvando ? 'Guardando…' : rotuloSalvar}</button>
      </div>
      {erro && <p role="alert" className="text-perigo">{erro}</p>}
    </form>
  )
}

const limitar = (valor: string, min: number, max: number) =>
  Math.min(max, Math.max(min, Math.trunc(Number(valor)) || min))

function Rotulo({ texto, nota, erro, children }: { texto: string; nota?: string; erro?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 font-medium">
      <span className="flex justify-between gap-3">
        {texto}
        {nota && <span className="text-sm font-normal text-suave tabular-nums">{nota}</span>}
      </span>
      {children}
      {erro && <span className="text-sm font-normal text-perigo">{erro}</span>}
    </label>
  )
}

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { api, mensagem, type Avaliacao } from '../api'
import OrbeIA, { type EstadoOrbe } from './OrbeIA'

const RESULTADO: Record<Avaliacao['resultado'], { rotulo: string; cor: string }> = {
  CORRETA: { rotulo: 'Correta', cor: 'bg-green-600' },
  PARCIAL: { rotulo: 'Quase lá', cor: 'bg-ambar' },
  INCORRETA: { rotulo: 'Revise este ponto', cor: 'bg-red-600' },
}

interface Troca {
  resposta: string
  avaliacao: Avaliacao
}

export default function Questionario({ resumoId, titulo, registrar, fechar }: {
  resumoId: number
  titulo: string
  /** ausente quando a sequência de revisões já foi concluída */
  registrar?: (anotacao: string) => Promise<unknown>
  fechar: () => void
}) {
  const [perguntas, setPerguntas] = useState<string[] | null>(null)
  const [tentativa, setTentativa] = useState(0)
  const [trocas, setTrocas] = useState<Troca[]>([])
  const [texto, setTexto] = useState('')
  // mensagem enviada que a IA ainda está processando
  const [enviado, setEnviado] = useState<string | null>(null)
  const [registrada, setRegistrada] = useState<string | null>(null)
  const [erro, setErro] = useState('')
  const conversa = useRef<HTMLDivElement>(null)
  // o StrictMode roda o efeito duas vezes: sem isto, cada abertura geraria dois questionários
  const pedido = useRef<{ chave: string; promessa: ReturnType<typeof api.gerarQuestionario> } | null>(null)

  useEffect(() => {
    let atual = true
    const chave = `${resumoId}:${tentativa}`
    if (pedido.current?.chave !== chave) pedido.current = { chave, promessa: api.gerarQuestionario(resumoId) }
    pedido.current.promessa.then(
      (q) => atual && setPerguntas(q.perguntas),
      (e) => atual && setErro(mensagem(e)),
    )
    return () => {
      atual = false
    }
  }, [resumoId, tentativa])

  useEffect(() => {
    conversa.current?.scrollTo({ top: conversa.current.scrollHeight })
  }, [perguntas, trocas, enviado, registrada, erro])

  const pergunta = perguntas?.[trocas.length]
  const final = !!perguntas && trocas.length === perguntas.length
  const podeEscrever = !!pergunta || (final && !!registrar && registrada === null)

  const estado: EstadoOrbe =
    enviado !== null || (!perguntas && !erro) ? 'formulando'
      // a resposta da IA fica "finalizada" até o usuário começar a escrever a próxima
      : registrada !== null || (trocas.length > 0 && !texto) ? 'finalizado'
        : 'aguardando'

  async function enviar(e?: FormEvent) {
    e?.preventDefault()
    const mensagemDoUsuario = texto.trim()
    if (!mensagemDoUsuario || enviado !== null || !podeEscrever) return
    setEnviado(mensagemDoUsuario)
    setTexto('')
    setErro('')
    try {
      if (pergunta) {
        const avaliacao = await api.avaliarResposta(resumoId, pergunta, mensagemDoUsuario)
        setTrocas((anteriores) => [...anteriores, { resposta: mensagemDoUsuario, avaliacao }])
      } else {
        await registrar?.(mensagemDoUsuario)
        setRegistrada(mensagemDoUsuario)
      }
    } catch (falha) {
      setErro(mensagem(falha))
      setTexto(mensagemDoUsuario)
    } finally {
      setEnviado(null)
    }
  }

  function aoTeclar(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      void enviar()
    }
  }

  return (
    <section aria-label="Revisão com a IA" className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center justify-between gap-3 px-4 py-3">
        <h1 className="flex min-w-0 items-center gap-2 font-bold">
          <Estrela />
          <span className="flex-none">AI Assist</span>
          <span className="truncate font-normal text-suave">· {titulo}</span>
        </h1>
        <button className="size-8 rounded-md text-xl text-suave hover:bg-pedra" aria-label="Fechar revisão" onClick={fechar}>×</button>
      </header>

      <div className="flex flex-col items-center gap-2 px-4 pb-2">
        <OrbeIA estado={estado} />
        <p className="text-center text-sm text-suave">Responda de memória. O resumo não aparece nesta tela.</p>
      </div>

      <div ref={conversa} role="log" aria-label="Conversa" className="flex min-h-[80px] flex-1 flex-col gap-2.5 overflow-y-auto px-3 py-4">
        {perguntas?.slice(0, trocas.length + 1).map((p, i) => (
          <div key={i} className="contents">
            <DaIA>{p}</DaIA>
            {trocas[i] && (
              <>
                <DoUsuario>{trocas[i].resposta}</DoUsuario>
                <Devolutiva avaliacao={trocas[i].avaliacao} />
              </>
            )}
          </div>
        ))}
        {final && (registrar || registrada !== null
          ? <DaIA>O que mais você entendeu ou aprendeu?</DaIA>
          : <DaIA>Você respondeu tudo. A sequência de revisões deste resumo já está concluída.</DaIA>)}
        {registrada !== null && (
          <>
            <DoUsuario>{registrada}</DoUsuario>
            <DaIA>Revisão registrada.</DaIA>
          </>
        )}
        {enviado !== null && <DoUsuario>{enviado}</DoUsuario>}
        {erro && <p role="alert" className="text-perigo">{erro}</p>}
        {erro && !perguntas && (
          <button className="btn-sec !h-10 self-start" onClick={() => { setErro(''); setTentativa((n) => n + 1) }}>Tentar de novo</button>
        )}
      </div>

      <form onSubmit={enviar} className="m-3 mt-0 overflow-hidden rounded-xl bg-white shadow-sm">
        <textarea className="block w-full resize-none px-4 pt-3 pb-2" rows={2} maxLength={final ? 600 : 1000}
          aria-label="Sua resposta" placeholder={podeEscrever ? 'Escreva sua resposta…' : ''}
          value={texto} disabled={!podeEscrever} onChange={(e) => setTexto(e.target.value)} onKeyDown={aoTeclar} />
        <div className="flex items-center justify-between bg-papel px-4 py-2 text-sm">
          <span className="flex items-center gap-2 text-suave">
            <Estrela />
            {!perguntas ? 'Criando perguntas…' : final ? 'Registro da revisão' : `Pergunta ${trocas.length + 1} de ${perguntas.length}`}
          </span>
          <button type="submit" className="size-8 rounded-md hover:bg-nevoa" aria-label="Enviar"
            disabled={!podeEscrever || !texto.trim() || enviado !== null}>
            <svg className="mx-auto" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 3L10 14M21 3l-7 18-4-7-7-4z" />
            </svg>
          </button>
        </div>
      </form>
    </section>
  )
}

function Estrela() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="#16a34a" aria-hidden="true">
      <path d="M10 4l2.2 6.3L18.5 12.5l-6.3 2.2L10 21l-2.2-6.3L1.5 12.5l6.3-2.2zM19 1l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" />
    </svg>
  )
}

function DaIA({ children }: { children: ReactNode }) {
  return <p className="max-w-[min(85%,720px)] self-start rounded-xl bg-white px-4 py-2.5 break-words shadow-sm">{children}</p>
}

function DoUsuario({ children }: { children: ReactNode }) {
  return <p className="max-w-[min(85%,720px)] self-end rounded-xl bg-black px-4 py-2.5 break-words whitespace-pre-wrap text-white">{children}</p>
}

function Devolutiva({ avaliacao }: { avaliacao: Avaliacao }) {
  return (
    <div className="flex max-w-[min(85%,720px)] flex-col gap-1.5 self-start rounded-xl bg-white px-4 py-2.5 shadow-sm">
      <span className="flex items-center gap-2 font-semibold">
        <span aria-hidden="true" className={`size-2.5 rounded-full ${RESULTADO[avaliacao.resultado].cor}`} />
        {RESULTADO[avaliacao.resultado].rotulo}
      </span>
      <p className="break-words">{avaliacao.comentario}</p>
      {avaliacao.fontes.length > 0 && (
        <p className="text-sm break-words text-suave">Fontes: {avaliacao.fontes.join(', ')}</p>
      )}
    </div>
  )
}

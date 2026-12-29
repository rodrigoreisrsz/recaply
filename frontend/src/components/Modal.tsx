import { useEffect, useId, useRef, type ReactNode } from 'react'

interface Props {
  titulo: string
  children: ReactNode
  /** sem `confirmar`, o modal é só um aviso, com o botão "Entendi" */
  confirmar?: { rotulo: string; acao: () => void; perigo?: boolean }
  ocupado?: boolean
  rotuloFechar?: string
  fechar: () => void
}

/** usa <dialog> nativo: prende o foco, fecha no Esc e devolve o foco ao fechar */
export default function Modal({ titulo, children, confirmar, ocupado, rotuloFechar = 'Entendi', fechar }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()

  useEffect(() => {
    const dialogo = ref.current!
    dialogo.showModal()
    return () => dialogo.close()
  }, [])

  return (
    <dialog ref={ref} aria-labelledby={`${id}-titulo`} aria-describedby={`${id}-texto`}
      onCancel={(e) => {
        e.preventDefault() // quem decide se o modal sai da tela é o React
        if (!ocupado) fechar()
      }}
      // o conteúdo cobre o dialog inteiro, então um clique no próprio dialog foi no fundo
      onClick={(e) => e.target === e.currentTarget && !ocupado && fechar()}
      className="m-auto w-[min(420px,calc(100vw-32px))] rounded-xl border border-black/10 bg-white p-0 text-tinta shadow-[0_18px_60px_#00000029] backdrop:bg-[#000]/50">
      <div className="flex flex-col gap-3 p-6">
        <h2 id={`${id}-titulo`} className="text-[22px] leading-[1.27] font-bold tracking-[-0.25px]">{titulo}</h2>
        <div id={`${id}-texto`} className="break-words text-suave">{children}</div>
        <div className="mt-3 flex flex-wrap justify-end gap-3">
          {/* o primeiro botão recebe o foco: em ação destrutiva, é o que não faz nada */}
          <button type="button" className={confirmar ? 'btn-sec' : 'btn-pri'} disabled={ocupado} onClick={fechar}>
            {confirmar ? 'Cancelar' : rotuloFechar}
          </button>
          {confirmar && (
            <button type="button" disabled={ocupado} onClick={confirmar.acao}
              className={confirmar.perigo ? 'btn bg-perigo text-white enabled:hover:bg-perigo-hover' : 'btn-pri'}>
              {confirmar.rotulo}
            </button>
          )}
        </div>
      </div>
    </dialog>
  )
}

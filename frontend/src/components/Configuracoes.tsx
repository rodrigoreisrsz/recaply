import { Moon, Settings, Sun } from 'lucide-react'
import { useState } from 'react'
import { mudarTema, temaAtual, type Tema } from '../tema'
import Modal from './Modal'

const TEMAS = [
  ['claro', 'Claro', Sun],
  ['escuro', 'Escuro', Moon],
] as const

/** botão "Configurações" e a janela que ele abre */
export default function Configuracoes({ className }: { className: string }) {
  const [aberto, setAberto] = useState(false)
  const [tema, setTema] = useState<Tema>(temaAtual)

  function escolher(novo: Tema) {
    mudarTema(novo)
    setTema(novo)
  }

  return (
    <>
      <button type="button" className={`flex items-center justify-center gap-2 ${className}`} onClick={() => setAberto(true)}>
        <Settings size={18} aria-hidden="true" />
        Configurações
      </button>
      {aberto && (
        <Modal titulo="Configurações" rotuloFechar="Fechar" fechar={() => setAberto(false)}>
          <span className="mb-2 block font-medium text-tinta">Tema</span>
          <span role="group" aria-label="Tema" className="grid grid-cols-2 gap-2">
            {TEMAS.map(([valor, nome, Icone]) => (
              <button key={valor} type="button" aria-pressed={tema === valor} onClick={() => escolher(valor)}
                className={`flex h-11 items-center justify-center gap-2 rounded-lg border font-medium text-tinta ${tema === valor ? 'border-tinta bg-nevoa' : 'border-linha'}`}>
                <Icone size={18} aria-hidden="true" />
                {nome}
              </button>
            ))}
          </span>
        </Modal>
      )}
    </>
  )
}

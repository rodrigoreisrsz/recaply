export type Tema = 'claro' | 'escuro'

const CHAVE = 'recaply.tema'

export const temaAtual = (): Tema => (document.documentElement.dataset.tema === 'escuro' ? 'escuro' : 'claro')

function aplicar(tema: Tema) {
  document.documentElement.dataset.tema = tema
}

export function mudarTema(tema: Tema) {
  localStorage.setItem(CHAVE, tema)
  aplicar(tema)
}

// sem escolha guardada, vale o tema do sistema
const guardado = localStorage.getItem(CHAVE)
aplicar(
  guardado === 'claro' || guardado === 'escuro' ? guardado
    : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro',
)

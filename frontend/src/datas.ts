import type { Resumo } from './api'

/** "2026-12-27" como data local (new Date(iso) usaria UTC e voltaria um dia) */
export function lerData(iso: string): Date {
  const [a, m, d] = iso.split('-').map(Number)
  return new Date(a, m - 1, d)
}

export function hoje(): Date {
  const t = new Date()
  return new Date(t.getFullYear(), t.getMonth(), t.getDate())
}

export function somarDias(data: Date, dias: number): Date {
  const t = new Date(data)
  t.setDate(t.getDate() + dias)
  return t
}

export const diasAte = (data: Date) => Math.round((data.getTime() - hoje().getTime()) / 86_400_000)

export const porExtenso = (data: Date, comAno = data.getFullYear() !== hoje().getFullYear()) =>
  data.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: comAno ? 'numeric' : undefined })

export const pendente = (r: Resumo) => r.situacao === 'ATRASADA' || r.situacao === 'PARA_HOJE'

export function quando(r: Resumo): string {
  if (!r.proximaRevisao) return 'Concluída'
  const data = lerData(r.proximaRevisao)
  const dias = diasAte(data)
  if (dias === -1) return 'Ontem'
  if (dias < 0) return `Há ${-dias} dias`
  if (dias === 0) return 'Hoje'
  if (dias === 1) return 'Amanhã'
  return porExtenso(data)
}

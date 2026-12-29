import { useEffect, useRef } from 'react'
import { temaAtual } from '../tema'

export type EstadoOrbe = 'aguardando' | 'formulando' | 'finalizado'

const ESTADOS: Record<EstadoOrbe, { rotulo: string; claro: string; escuro: string; giro: number; pulso: number }> = {
  aguardando: { rotulo: 'Aguardando', claro: '180, 120, 0', escuro: '255, 221, 64', giro: 0.25, pulso: 0.015 },
  formulando: { rotulo: 'Formulando', claro: '222, 84, 0', escuro: '255, 145, 36', giro: 1.4, pulso: 0.06 },
  finalizado: { rotulo: 'Finalizado', claro: '13, 138, 62', escuro: '74, 255, 128', giro: 0.4, pulso: 0.015 },
}

// pontos espalhados por igual na esfera (espiral de Fibonacci), cada um ligado aos vizinhos mais próximos
const PONTOS = Array.from({ length: 110 }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / 110
  const raio = Math.sqrt(1 - y * y)
  const angulo = i * Math.PI * (3 - Math.sqrt(5))
  return [Math.cos(angulo) * raio, y, Math.sin(angulo) * raio] as const
})

const LIGACOES = (() => {
  const pares = new Map<string, [number, number]>()
  PONTOS.forEach((a, i) => {
    PONTOS.map((b, j) => [Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), j])
      .sort((x, y) => x[0] - y[0])
      .slice(1, 6)
      .forEach(([, j]) => pares.set(`${Math.min(i, j)}-${Math.max(i, j)}`, [i, j]))
  })
  return [...pares.values()]
})()

const LADO = 180

export default function OrbeIA({ estado }: { estado: EstadoOrbe }) {
  const tela = useRef<HTMLCanvasElement>(null)
  // o laço de animação lê daqui: trocar de estado muda cor e ritmo sem a esfera saltar
  const atual = useRef(estado)

  useEffect(() => {
    atual.current = estado
  }, [estado])

  useEffect(() => {
    const canvas = tela.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const escala = window.devicePixelRatio || 1
    canvas.width = canvas.height = LADO * escala
    ctx.scale(escala, escala)

    const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let angulo = 0
    let antes = performance.now()
    let quadro = 0

    function desenhar(agora: number) {
      const { giro, pulso, ...cores } = ESTADOS[atual.current]
      const rgb = cores[temaAtual()]
      if (!semMovimento) angulo += (Math.min(agora - antes, 50) / 1000) * giro
      antes = agora

      const raio = 72 * (semMovimento ? 1 : 1 + pulso * Math.sin(agora / 260))
      const centro = LADO / 2
      const projetados = PONTOS.map(([x, y, z]) => {
        const xr = x * Math.cos(angulo) + z * Math.sin(angulo)
        const zr = z * Math.cos(angulo) - x * Math.sin(angulo)
        const yr = y * Math.cos(0.35) - zr * Math.sin(0.35)
        const zf = y * Math.sin(0.35) + zr * Math.cos(0.35)
        return { x: centro + xr * raio, y: centro + yr * raio, frente: (zf + 1) / 2 }
      })

      ctx!.clearRect(0, 0, LADO, LADO)
      const brilho = ctx!.createRadialGradient(centro, centro, 0, centro, centro, centro)
      brilho.addColorStop(0, `rgba(${rgb}, 0.14)`)
      brilho.addColorStop(1, `rgba(${rgb}, 0)`)
      ctx!.fillStyle = brilho
      ctx!.fillRect(0, 0, LADO, LADO)

      ctx!.lineWidth = 0.8
      for (const [i, j] of LIGACOES) {
        const a = projetados[i]
        const b = projetados[j]
        ctx!.strokeStyle = `rgba(${rgb}, ${0.12 + 0.6 * ((a.frente + b.frente) / 2) ** 2})`
        ctx!.beginPath()
        ctx!.moveTo(a.x, a.y)
        ctx!.lineTo(b.x, b.y)
        ctx!.stroke()
      }

      ctx!.shadowColor = `rgb(${rgb})`
      for (const p of projetados) {
        ctx!.shadowBlur = p.frente > 0.5 ? 4 : 0
        ctx!.fillStyle = `rgba(${rgb}, ${0.35 + 0.65 * p.frente})`
        ctx!.beginPath()
        ctx!.arc(p.x, p.y, 1 + 1.8 * p.frente, 0, Math.PI * 2)
        ctx!.fill()
      }
      ctx!.shadowBlur = 0

      // com movimento reduzido a esfera fica parada, mas continua redesenhando para acompanhar a cor
      quadro = requestAnimationFrame(desenhar)
    }

    quadro = requestAnimationFrame(desenhar)
    return () => cancelAnimationFrame(quadro)
  }, [])

  const { rotulo, ...cores } = ESTADOS[estado]
  const rgb = cores[temaAtual()]
  return (
    <div className="flex flex-col items-center gap-1">
      <canvas ref={tela} aria-hidden="true" style={{ width: LADO, height: LADO }} />
      <span role="status" className="text-sm font-semibold tracking-[0.18em] uppercase"
        style={{ color: `rgb(${rgb})` }}>
        {rotulo}
      </span>
    </div>
  )
}

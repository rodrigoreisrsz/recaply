import { useRef, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from 'react'
import { ApiError, api, mensagem, type Sessao } from '../api'

type Campo = 'name' | 'email' | 'password'
type Erros = Partial<Record<Campo, string>>

// Mesmas regras de UserRegisterRequest e UserLoginRequest
const REGRA: Record<Campo, (v: string) => string> = {
  name: (v) => !v.trim() ? 'Nome é obrigatório.' : v.trim().length < 3 || v.trim().length > 100 ? 'Nome deve ter entre 3 a 100 caracteres.' : '',
  email: (v) => !v.trim() ? 'E-mail é obrigatório.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? 'Informe um e-mail válido com @ e domínio (ex: nome@exemplo.com).' : '',
  password: (v) => !v.trim() ? 'Senha é obrigatória.' : v.length < 6 || v.length > 72 ? 'Senha deve ter entre 6 a 72 caracteres.' : '',
}

export default function Login({ aoEntrar, expirou }: { aoEntrar: (s: Sessao) => void; expirou: boolean }) {
  const [cadastro, setCadastro] = useState(false)
  const [valores, setValores] = useState<Record<Campo, string>>({ name: '', email: '', password: '' })
  const [erros, setErros] = useState<Erros>({})
  const [erroGeral, setErroGeral] = useState(expirou ? 'Sua sessão expirou. Entre de novo.' : '')
  const [verSenha, setVerSenha] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const form = useRef<HTMLFormElement>(null)

  function campo(c: Campo) {
    return {
      name: c,
      value: valores[c],
      erro: erros[c],
      onChange: (e: { target: { value: string } }) => {
        setValores((v) => ({ ...v, [c]: e.target.value }))
        setErros((x) => ({ ...x, [c]: '' }))
        setErroGeral('')
      },
    }
  }

  function alternar() {
    setCadastro(!cadastro)
    setValores((v) => ({ name: '', email: v.email, password: '' }))
    setErros({})
    setErroGeral('')
    setVerSenha(false)
  }

  async function enviar(e: FormEvent) {
    e.preventDefault()
    const campos: Campo[] = cadastro ? ['name', 'email', 'password'] : ['email', 'password']
    const novos: Erros = {}
    for (const c of campos) {
      const m = REGRA[c](valores[c])
      if (m) novos[c] = m
    }
    setErros(novos)
    setErroGeral('')
    const ruim = campos.find((c) => novos[c])
    if (ruim) {
      form.current?.querySelector<HTMLInputElement>(`[name="${ruim}"]`)?.focus()
      return
    }

    setEnviando(true)
    const email = valores.email.trim()
    try {
      if (cadastro) await api.cadastrar(valores.name.trim(), email, valores.password)
      aoEntrar(await api.entrar(email, valores.password))
    } catch (e) {
      if (e instanceof ApiError && Object.keys(e.campos).length) setErros(e.campos as Erros)
      else setErroGeral(mensagem(e))
      setEnviando(false)
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#cfe6fb] dark:bg-[#0f1c2b]">
      <Mesa />
      <main className="relative grid flex-1 place-items-center px-4 py-8">
        <div className="flex w-full max-w-[440px] flex-col gap-6 rounded-xl border border-black/10 bg-white p-[clamp(24px,4vw,40px)] shadow-[0_18px_60px_#00000012,0_6px_15px_#00000008]">
          <span className="text-lg font-bold tracking-[-0.25px]">Recaply</span>
          <h1 className="text-[34px] leading-[1.08] font-bold tracking-[-1px] text-balance">
            {cadastro ? 'Um lugar para tudo o que você estuda' : 'Seus resumos estão aqui'}
          </h1>
          <form ref={form} onSubmit={enviar} noValidate className="flex flex-col gap-3.5">
            {cadastro && <Entrada rotulo="Nome" autoComplete="name" {...campo('name')} />}
            <Entrada rotulo="E-mail" inputMode="email" autoComplete="email" autoCapitalize="none" {...campo('email')} />
            <Entrada rotulo="Senha" type={verSenha ? 'text' : 'password'} autoComplete={cadastro ? 'new-password' : 'current-password'}
              dica={cadastro ? 'Use pelo menos 6 caracteres.' : undefined} {...campo('password')}>
              <button type="button" onClick={() => setVerSenha(!verSenha)} aria-label={verSenha ? 'Ocultar senha' : 'Mostrar senha'}
                className="absolute top-0.5 right-0.5 h-11 rounded-md px-3 text-[15px] font-medium text-suave hover:bg-nevoa">
                {verSenha ? 'Ocultar' : 'Mostrar'}
              </button>
            </Entrada>
            {erroGeral && <p role="alert" className="text-sm text-perigo">{erroGeral}</p>}
            <button type="submit" disabled={enviando} className="btn-pri mt-1 !h-12">
              {enviando ? (cadastro ? 'Criando conta…' : 'Entrando…') : cadastro ? 'Criar conta' : 'Entrar'}
            </button>
          </form>
          <p className="text-suave">
            {cadastro ? 'Já tem conta?' : 'Ainda não tem conta?'}{' '}
            <button type="button" onClick={alternar} disabled={enviando} className="min-h-8 px-0.5 font-semibold text-tinta underline underline-offset-[3px]">
              {cadastro ? 'Entrar' : 'Criar conta'}
            </button>
          </p>
        </div>
      </main>
    </div>
  )
}

type EntradaProps = InputHTMLAttributes<HTMLInputElement> & { rotulo: string; erro?: string; dica?: string; children?: ReactNode }

function Entrada({ rotulo, erro, dica, children, ...input }: EntradaProps) {
  const id = `campo-${input.name}`
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-medium">{rotulo}</label>
      <div className="relative">
        <input id={id} {...input} aria-invalid={!!erro} aria-describedby={`${id}-nota`}
          className={`h-12 w-full rounded-lg border bg-white px-3.5 ${children ? 'pr-24' : ''} ${erro ? 'border-red-600' : 'border-linha'}`} />
        {children}
      </div>
      <span id={`${id}-nota`} className={`text-sm ${erro ? 'text-perigo' : 'text-suave'}`}>{erro || dica}</span>
    </div>
  )
}

const FOLHAS = [
  ['translate(26 -24) rotate(-6 135 165)', 'Complexidade', 'Big O', '#ffb110', '#fff0cc'],
  ['translate(186 116) rotate(4 135 165)', 'Índices B-tree', 'no PostgreSQL', '#dc2626', '#e6f3fe'],
  ['translate(60 520) rotate(-3 135 165)', 'Injeção de', 'dependência', '#0075de', '#f2f1ef'],
  ['translate(1010 30) rotate(-4 135 165)', 'TCP: handshake', 'e janela', '#0075de', '#fef3f1'],
  ['translate(1210 170) rotate(6 135 165)', 'Hash e', 'colisões', '#a39e98', '#e6f3fe'],
  ['translate(1060 530) rotate(3 135 165)', 'Transações', 'e isolamento', '#ffb110', '#f2f1ef'],
]

/** Ilustração de fundo: folhas sobre a mesa */
function Mesa() {
  return (
    <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 size-full dark:brightness-[0.35]">
      <path d="M290 210C420 210 460 330 560 380M250 660C400 660 450 560 560 520M1150 190C1020 190 980 320 880 370M1190 640C1050 640 990 560 880 520M250 210C130 330 130 540 220 650M1180 200C1330 330 1330 520 1220 640"
        fill="none" stroke="#0d0d0d" strokeWidth="2" />
      {FOLHAS.map(([pos, a, b, cor, bloco]) => (
        <g key={pos} transform={pos}>
          <rect x="8" y="12" width="270" height="330" rx="12" fill="#a9cdec" />
          <rect width="270" height="330" rx="12" fill="#ffffff" />
          <circle cx="32" cy="38" r="9" fill={cor} />
          {[a, b].map((linha, i) => (
            <text key={linha} x="24" y={82 + i * 27} fontSize="22" fontWeight="700" letterSpacing="-0.4" fill="#0d0d0d">{linha}</text>
          ))}
          <g fill="#dfdcd9">
            {[[136, 222], [156, 196], [176, 140], [284, 210], [304, 120]].map(([y, w]) => (
              <rect key={y} x="24" y={y} width={w} height="10" rx="3" />
            ))}
          </g>
          <rect x="24" y="202" width="222" height="64" rx="8" fill={bloco} />
        </g>
      ))}
    </svg>
  )
}

import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { SESSAO_EXPIRADA, apagarSessao, guardarSessao, lerSessao, type Sessao } from './api'
import Biblioteca from './pages/Biblioteca'
import Login from './pages/Login'
import PaginaResumo from './pages/PaginaResumo'
import PaginaRevisao from './pages/PaginaRevisao'

export default function App() {
  const [sessao, setSessao] = useState(lerSessao)
  const [expirou, setExpirou] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const aoExpirar = () => {
      setExpirou(true)
      setSessao(null)
    }
    window.addEventListener(SESSAO_EXPIRADA, aoExpirar)
    return () => window.removeEventListener(SESSAO_EXPIRADA, aoExpirar)
  }, [])

  function entrar(nova: Sessao) {
    guardarSessao(nova)
    setExpirou(false)
    setSessao(nova)
  }

  function sair() {
    apagarSessao()
    setSessao(null)
    navigate('/entrar')
  }

  if (!sessao) {
    return (
      <Routes>
        <Route path="/entrar" element={<Login aoEntrar={entrar} expirou={expirou} />} />
        <Route path="*" element={<Navigate to="/entrar" replace />} />
      </Routes>
    )
  }

  return (
    <Routes>
      <Route path="/" element={<Biblioteca aoSair={sair} />} />
      <Route path="/resumos/:id" element={<RotaResumo aoSair={sair} />} />
      <Route path="/resumos/:id/revisar" element={<RotaRevisao />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function RotaRevisao() {
  const { id } = useParams()
  return <PaginaRevisao key={id} id={Number(id)} />
}

// a key zera o estado da página ao trocar de resumo pela barra lateral
function RotaResumo({ aoSair }: { aoSair: () => void }) {
  const { id } = useParams()
  return <PaginaResumo key={id} id={Number(id)} aoSair={aoSair} />
}

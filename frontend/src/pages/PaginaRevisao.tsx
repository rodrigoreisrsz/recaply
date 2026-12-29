import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, mensagem, type Resumo } from '../api'
import Questionario from '../components/Questionario'

/** Tela só da revisão: o conteúdo do resumo não aparece, para responder de memória. */
export default function PaginaRevisao({ id }: { id: number }) {
  const navigate = useNavigate()
  const [resumo, setResumo] = useState<Resumo | null>(null)
  const [erro, setErro] = useState('')
  const voltar = `/resumos/${id}`

  // a API não tem GET /resumos/{id}: o resumo vem da lista
  useEffect(() => {
    api.listarResumos().then(
      (lista) => {
        const achado = lista.find((r) => r.resumo_id === id)
        if (achado) setResumo(achado)
        else setErro('Resumo não encontrado.')
      },
      (e) => setErro(mensagem(e)),
    )
  }, [id])

  return (
    <main className="flex h-dvh flex-col bg-nevoa leading-normal">
      {resumo ? (
        <Questionario resumoId={id} titulo={resumo.titulo} fechar={() => navigate(voltar)}
          registrar={resumo.situacao === 'CONCLUIDA' ? undefined : (anotacao) => api.criarRevisao(id, anotacao)} />
      ) : erro ? (
        <p role="alert" className="p-4 text-perigo">{erro} <Link to="/" className="underline">Voltar à biblioteca</Link></p>
      ) : (
        <p className="p-4 text-suave">Carregando…</p>
      )}
    </main>
  )
}

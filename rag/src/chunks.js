// Corta o texto em pedaços de até `tamanho` caracteres; cada um repete os
// últimos `overlap` do anterior, para não perder a ideia que caiu na divisa.
export function dividir(texto, tamanho, overlap) {
  if (overlap >= tamanho) throw new Error('O overlap precisa ser menor que o tamanho do chunk.')
  const limpo = texto.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
  const pedacos = []
  for (let inicio = 0; inicio < limpo.length; inicio += tamanho - overlap) {
    pedacos.push(limpo.slice(inicio, inicio + tamanho))
    if (inicio + tamanho >= limpo.length) break
  }
  return pedacos
}

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dividir } from '../src/chunks.js'

test('respeita o tamanho e repete o overlap', () => {
  const texto = Array.from({ length: 1200 }, (_, i) => i % 10).join('')
  const pedacos = dividir(texto, 500, 100)
  assert.deepEqual(pedacos.map((p) => p.length), [500, 500, 400])
  assert.equal(pedacos[0].slice(-100), pedacos[1].slice(0, 100))
})

test('texto curto vira um chunk só e texto vazio, nenhum', () => {
  assert.deepEqual(dividir('oi', 500, 100), ['oi'])
  assert.deepEqual(dividir('  \n ', 500, 100), [])
})

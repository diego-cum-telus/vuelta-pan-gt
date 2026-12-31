const test = require('node:test')
const assert = require('node:assert/strict')
const { initial, apply } = require('../domain')

const event = { type: 'close', id: 'A1', sold: 98, returned: 18, damaged: 4, traysBack: 9 }
const expected = { closed: true, traysDue: 1 }
const invalid = { type: 'close', id: 'A1', sold: 102, returned: 18, damaged: 4, traysBack: 9 }
const target = (state) => state.items.find((x) => x.id === event.id)

test('operación representativa con los valores publicados', () => {
  const after = apply(initial(), event)
  for (const [key, value] of Object.entries(expected)) assert.deepEqual(target(after)[key], value)
})

test('el caso inválido conserva el registro original', () => {
  const seed = initial(),
    before = structuredClone(seed)
  assert.throws(() => apply(seed, invalid))
  assert.deepEqual(seed, before)
})

test('un único movimiento, sin modificar otros registros', () => {
  const seed = initial(),
    before = structuredClone(seed),
    after = apply(seed, event)
  assert.notEqual(seed, after)
  assert.deepEqual(seed, before)
  assert.equal(target(after).history.length, 1)
  assert.deepEqual(
    after.items.filter((x) => x.id !== event.id),
    seed.items.filter((x) => x.id !== event.id),
  )
  assert.deepEqual(JSON.parse(JSON.stringify(after)), after)
})

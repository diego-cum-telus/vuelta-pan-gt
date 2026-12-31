const test = require('node:test')
const assert = require('node:assert/strict')
const { initial, apply } = require('../domain')

const demo = { type: 'close', id: 'A1', sold: 98, returned: 18, damaged: 4, traysBack: 9 }

test('El cierre de Ruta del Lago guarda el conteo completo y deja una bandeja pendiente', () => {
  const state = initial()
  assert.deepEqual(state.items[0], {
    id: 'A1',
    name: 'Ruta del Lago',
    loaded: 120,
    trays: 10,
    closed: false,
    traysDue: 0,
    history: [],
  })
  const closed = apply(state, demo).items[0]
  assert.equal(closed.closed, true)
  assert.equal(closed.traysDue, 1)
  assert.deepEqual(closed.history, [
    { type: 'close', sold: 98, returned: 18, damaged: 4, traysBack: 9 },
  ])
})

test('Rechaza un descuadre, cantidades inválidas, bandejas de más y un segundo cierre', () => {
  const state = initial()
  assert.throws(() => apply(state, { ...demo, sold: 102 }), /pan cargado/)
  assert.throws(() => apply(state, { ...demo, sold: '98' }), /cantidades enteras/)
  assert.throws(() => apply(state, { ...demo, returned: NaN }), /cantidades enteras/)
  assert.throws(() => apply(state, { ...demo, damaged: -1 }), /cantidades enteras/)
  assert.throws(() => apply(state, { ...demo, traysBack: 10.5 }), /cantidades enteras/)
  assert.throws(() => apply(state, { ...demo, traysBack: 11 }), /superan/)
  assert.throws(() => apply(apply(state, demo), demo), /ya está cerrada/)
  assert.throws(() => apply(state, { type: 'desconocida' }), /operación/)
  assert.throws(() => apply(state, { ...demo, id: 'ausente' }), /no se encontró/i)
})

test('Permite crear y cerrar una ruta con carga y bandejas en cero', () => {
  const state = initial()
  const item = {
    id: 'A4',
    name: 'Ruta del Mercado',
    loaded: 0,
    trays: 0,
    closed: false,
    traysDue: 0,
    history: [],
  }
  const added = apply(state, { type: 'add', item })
  assert.deepEqual(added.items[3], item)
  assert.throws(() => apply(added, { type: 'add', item }), /ya existe/i)
  for (const change of [
    { id: ' A4' },
    { name: ' ' },
    { loaded: Infinity },
    { traysDue: 1 },
    { closed: true },
  ]) {
    assert.throws(() => apply(state, { type: 'add', item: { ...item, ...change } }), Error)
  }
  const closed = apply(added, {
    type: 'close',
    id: item.id,
    sold: 0,
    returned: 0,
    damaged: 0,
    traysBack: 0,
  })
  assert.equal(closed.items[3].closed, true)
  assert.equal(closed.items[3].traysDue, 0)
})

test('Un cierre copia solo la ruta seleccionada y conserva el estado anterior', () => {
  const state = initial()
  const before = JSON.stringify(state)
  state.items.forEach((item) => {
    Object.freeze(item.history)
    Object.freeze(item)
  })
  Object.freeze(state.items)
  Object.freeze(state)
  const next = apply(state, demo)
  assert.equal(JSON.stringify(state), before)
  assert.notEqual(next, state)
  assert.notEqual(next.items, state.items)
  assert.notEqual(next.items[0], state.items[0])
  assert.equal(next.items[1], state.items[1])
  assert.equal(next.items[2], state.items[2])
})

test('Las devoluciones posteriores reducen la deuda y preservan el historial del cierre', () => {
  const open = initial()
  const closed = apply(open, { ...demo, traysBack: 7 })
  const oneTray = { type: 'returnTrays', id: 'A1', traysBack: 1 }
  assert.throws(() => apply(open, oneTray), /Cerrá la ruta/)
  assert.throws(() => apply(closed, { ...oneTray, traysBack: 4 }), /las pendientes/)
  const partial = apply(closed, oneTray)
  assert.equal(closed.items[0].traysDue, 3)
  assert.equal(partial.items[0].traysDue, 2)
  const settled = apply(partial, { ...oneTray, traysBack: 2 })
  assert.equal(settled.items[0].traysDue, 0)
  assert.deepEqual(settled.items[0].history, [
    { type: 'close', sold: 98, returned: 18, damaged: 4, traysBack: 7 },
    { type: 'returnTrays', traysBack: 1 },
    { type: 'returnTrays', traysBack: 2 },
  ])
  assert.throws(() => apply(settled, oneTray), /las pendientes/)
})

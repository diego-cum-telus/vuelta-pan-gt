import React, { useState } from 'react'
import { Text, View } from 'react-native'
import { C, Hero, Card, Title, Note, Line, Button, Row, Field, Icon } from './ui'

const { apply } = require('./domain')

const closeFields = [
  { key: 'sold', label: 'Pan vendido' },
  { key: 'returned', label: 'Pan devuelto' },
  { key: 'damaged', label: 'Pan dañado' },
  { key: 'traysBack', label: 'Bandejas devueltas' },
]

function pendingTrays(count) {
  return count === 1 ? '1 bandeja pendiente' : count + ' bandejas pendientes'
}

function countFrom(text, label) {
  if (!/^\d+$/.test(text.trim())) {
    throw new Error(label + ' debe ser una cantidad entera de cero o más.')
  }
  return Number(text.trim())
}

function Totals({ title, children, footer }) {
  return (
    <Card>
      <Title>{title}</Title>
      {children}
      <Text style={{ color: C.deep, fontWeight: '700', fontSize: 16 }}>{footer}</Text>
    </Card>
  )
}

function CountLine({ label, count }) {
  return (
    <Line>
      <Note>{label}</Note>
      <Text style={{ color: C.ink, fontWeight: '700', fontSize: 15 }}>{count}</Text>
    </Line>
  )
}

export default function Product({ state, dispatch, top }) {
  const [page, setPage] = useState('home')
  const [selectedId, setSelectedId] = useState(null)
  const [fields, setFields] = useState({})
  const [review, setReview] = useState(null)
  const [error, setError] = useState('')

  const item = state.items.find(({ id }) => id === selectedId)

  function go(nextPage) {
    setError('')
    setPage(nextPage)
    top()
  }

  function change(key, value) {
    setError('')
    setFields((previous) => ({ ...previous, [key]: value }))
  }

  function open(route) {
    setSelectedId(route.id)
    if (route.closed) {
      go('detail')
      return
    }
    setFields(
      route.id === 'A1'
        ? { sold: '98', returned: '18', damaged: '4', traysBack: '9' }
        : { sold: String(route.loaded), returned: '0', damaged: '0', traysBack: String(route.trays) },
    )
    go('close')
  }

  function advance() {
    try {
      const action = { type: 'close', id: item.id }
      for (const { key, label } of closeFields) {
        action[key] = countFrom(fields[key], label)
      }
      const preview = apply(state, action).items.find(({ id }) => id === item.id)
      setReview({ action, traysDue: preview.traysDue })
      go('review')
    } catch (problem) {
      setError(problem.message)
    }
  }

  function confirm() {
    if (dispatch(review.action)) {
      setReview(null)
      go('home')
    }
  }

  function startNew() {
    setFields({ name: '', loaded: '', trays: '' })
    go('new')
  }

  function create() {
    try {
      let number = state.items.length + 1
      while (state.items.some(({ id }) => id === 'A' + number)) {
        number += 1
      }
      const route = {
        id: 'A' + number,
        name: fields.name.trim(),
        loaded: countFrom(fields.loaded, 'Pan cargado'),
        trays: countFrom(fields.trays, 'Bandejas'),
        closed: false,
        traysDue: 0,
        history: [],
      }
      if (dispatch({ type: 'add', item: route })) {
        go('home')
      }
    } catch (problem) {
      setError(problem.message)
    }
  }

  function recordReturn() {
    try {
      const traysBack = countFrom(fields.traysBack, 'Bandejas devueltas')
      if (dispatch({ type: 'returnTrays', id: item.id, traysBack })) {
        go('detail')
      }
    } catch (problem) {
      setError(problem.message)
    }
  }

  const feedback = error ? (
    <Text accessibilityRole="alert" style={{ color: C.danger, fontSize: 15 }}>
      {error}
    </Text>
  ) : null

  if (page === 'new') {
    return (
      <>
        <Card>
          <Title>Nueva ruta</Title>
          <Field
            label="Nombre de la ruta"
            value={fields.name}
            onChangeText={(value) => change('name', value)}
          />
          <Field
            label="Pan cargado"
            value={fields.loaded}
            keyboardType="number-pad"
            onChangeText={(value) => change('loaded', value)}
          />
          <Field
            label="Bandejas"
            value={fields.trays}
            keyboardType="number-pad"
            onChangeText={(value) => change('trays', value)}
          />
          {feedback}
          <Button label="Crear ruta" testID="create" icon="plus" onPress={create} />
        </Card>
        <Button label="Cancelar" secondary icon="arrow-left" onPress={() => go('home')} />
      </>
    )
  }

  if (item && !item.closed && page === 'close') {
    return (
      <>
        <Hero
          label="Conteo de salida"
          value={String(item.loaded)}
          hint={item.name + ' · ' + item.trays + ' bandejas'}
        />
        <Card>
          <Title>Conteo al regresar</Title>
          {closeFields.map(({ key, label }) => (
            <Field
              key={key}
              label={label}
              value={fields[key]}
              keyboardType="number-pad"
              onChangeText={(value) => change(key, value)}
            />
          ))}
          {feedback}
          <Button label="Revisar cierre" testID="advance" icon="arrow-right" onPress={advance} />
        </Card>
        <Button label="Cancelar" secondary icon="arrow-left" onPress={() => go('home')} />
      </>
    )
  }

  if (item && !item.closed && page === 'review' && review) {
    const { sold, returned, damaged, traysBack } = review.action
    return (
      <>
        <Hero
          label="Revisión del cierre"
          value={item.name}
          hint="Verificá el pan y las bandejas antes de confirmar."
        />
        <Totals
          title="Pan"
          footer={sold + returned + damaged + ' de ' + item.loaded + ' panes contabilizados'}
        >
          <CountLine label="Vendido" count={sold} />
          <CountLine label="Devuelto" count={returned} />
          <CountLine label="Dañado" count={damaged} />
        </Totals>
        <Totals
          title="Bandejas"
          footer={review.traysDue ? pendingTrays(review.traysDue) : 'Bandejas completas'}
        >
          <CountLine label="De salida" count={item.trays} />
          <CountLine label="Devueltas" count={traysBack} />
        </Totals>
        <Button label="Confirmar cierre" testID="confirm" icon="check" onPress={confirm} />
        <Button label="Volver al conteo" secondary icon="arrow-left" onPress={() => go('close')} />
      </>
    )
  }

  if (item && item.closed && (page === 'detail' || page === 'return')) {
    return (
      <>
        <Hero
          label="Ruta cerrada"
          value={item.name}
          hint={item.traysDue ? pendingTrays(item.traysDue) : 'Bandejas completas'}
        />
        {page === 'return' && item.traysDue > 0 ? (
          <Card>
            <Title>Devolver bandejas</Title>
            <Field
              label="Bandejas devueltas"
              value={fields.traysBack}
              keyboardType="number-pad"
              onChangeText={(value) => change('traysBack', value)}
            />
            {feedback}
            <Button label="Guardar devolución" icon="check" onPress={recordReturn} />
            <Button label="Cancelar" secondary icon="arrow-left" onPress={() => go('detail')} />
          </Card>
        ) : item.traysDue > 0 ? (
          <Button
            label="Registrar devolución"
            icon="inbox"
            onPress={() => {
              setFields({ traysBack: String(item.traysDue) })
              go('return')
            }}
          />
        ) : null}
        <Card>
          <Title>Historial de la ruta</Title>
          {item.history.map((entry, index) => (
            <View
              key={index}
              style={{ gap: 5, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 10 }}
            >
              <Line>
                <Text style={{ color: C.ink, fontWeight: '700' }}>
                  {entry.type === 'close' ? 'Cierre de entrega' : 'Devolución posterior'}
                </Text>
                <Icon
                  name={entry.type === 'close' ? 'check-circle' : 'inbox'}
                  size={18}
                  color={C.brand}
                />
              </Line>
              {entry.type === 'close' ? (
                <>
                  <CountLine label="Pan vendido" count={entry.sold} />
                  <CountLine label="Pan devuelto" count={entry.returned} />
                  <CountLine label="Pan dañado" count={entry.damaged} />
                </>
              ) : null}
              <CountLine label="Bandejas devueltas" count={entry.traysBack} />
            </View>
          ))}
        </Card>
        <Button label="Volver a las rutas" secondary icon="arrow-left" onPress={() => go('home')} />
      </>
    )
  }

  const openCount = state.items.filter((route) => !route.closed).length
  const trayCount = state.items.reduce((sum, route) => sum + route.traysDue, 0)
  const routes = [...state.items].sort(
    (a, b) => Number(a.closed && !a.traysDue) - Number(b.closed && !b.traysDue),
  )

  return (
    <>
      <Hero
        label={openCount === 1 ? 'Ruta por cerrar' : 'Rutas por cerrar'}
        value={String(openCount)}
        hint={
          trayCount ? pendingTrays(trayCount) + ' de recuperar en total' : 'Sin bandejas pendientes'
        }
      />
      <Card>
        <Title>Entregas</Title>
        {routes.map((route) => (
          <Row
            key={route.id}
            title={route.name}
            subtitle={
              route.traysDue
                ? pendingTrays(route.traysDue)
                : route.loaded + ' panes · ' + route.trays + ' bandejas'
            }
            right={route.closed ? 'Cerrada' : 'Abierta'}
            icon={route.traysDue ? 'inbox' : route.closed ? 'check-circle' : 'package'}
            testID={route.id === 'A1' ? 'open-demo' : undefined}
            onPress={() => open(route)}
          />
        ))}
      </Card>
      <Button label="Nueva ruta" testID="new" secondary icon="plus" onPress={startNew} />
    </>
  )
}

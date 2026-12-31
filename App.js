import React, { useState, useRef, useEffect } from 'react'
import {
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  KeyboardAvoidingView,
  Keyboard,
  StyleSheet,
} from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import AsyncStorage from '@react-native-async-storage/async-storage'
import Product from './Product'
import { C, Card, Icon, Button, Title, Note } from './ui'
const { initial, apply } = require('./domain')
const KEY = 'pilot-v1-' + C.slug
const example = () => ({ current: initial(), previous: null })
function Tool({ name, label, id, click, disabled = false }) {
  return (
    <Pressable
      disabled={disabled}
      accessibilityState={{ disabled }}
      testID={id}
      onPress={click}
      accessibilityLabel={label}
      accessibilityRole="button"
      style={({ pressed }) => [s.tool, { opacity: disabled ? 0.27 : pressed ? 0.65 : 1 }]}
    >
      <Icon name={name} size={21} />
    </Pressable>
  )
}
function Root() {
  const [snap, setSnap] = useState(null),
    [epoch, reset] = useState(0),
    [menu, show] = useState(false),
    [ask, confirm] = useState(false),
    [error, alert] = useState(''),
    [status, mark] = useState('Cargando…')
  const store = useRef(null),
    scroll = useRef(null),
    queue = useRef(Promise.resolve()),
    version = useRef(0)
  useEffect(() => {
    let active = true
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!active) return
        const next = raw ? JSON.parse(raw) : example()
        if (!next?.current || !Array.isArray(next.current.items)) throw Error()
        store.current = next
        setSnap(next)
        mark(raw ? 'Guardado en este equipo' : 'Datos de ejemplo')
      })
      .catch(() => {
        if (active) {
          alert('No pudimos leer los datos. Podés volver a abrir la app o restaurar los ejemplos.')
          mark('Error de lectura')
          show(true)
        }
      })
    return () => {
      active = false
    }
  }, [])
  function up() {
    Keyboard.dismiss()
    scroll.current?.scrollTo({ y: 0, animated: false })
  }
  function save(next) {
    const text = JSON.stringify(next),
      rev = ++version.current
    store.current = next
    setSnap(next)
    alert('')
    mark('Guardando…')
    queue.current = queue.current
      .then(() => AsyncStorage.setItem(KEY, text))
      .then(() => {
        if (rev === version.current) mark('Guardado en este equipo')
      })
      .catch(() => {
        if (rev === version.current) mark('Sin guardar · revisá el espacio')
      })
  }
  function dispatch(action) {
    try {
      const previous = store.current.current
      const current = apply(JSON.parse(JSON.stringify(previous)), action)
      if (!Array.isArray(current?.items)) throw Error('Estado inválido')
      save({ current, previous })
      up()
      return true
    } catch (err) {
      alert(err.message || 'Revisá la operación')
      up()
      return false
    }
  }
  function swap(next) {
    save(next)
    show(false)
    confirm(false)
    reset((x) => x + 1)
    up()
  }
  return (
    <SafeAreaView style={s.root}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.wrap}>
        <View style={s.top}>
          <View style={s.logo}>
            <Icon name={C.icon} color={C.accent} size={23} />
          </View>
          <View style={{ flex: 1, gap: 1 }}>
            <Text style={s.brand}>{C.name}</Text>
            <Text testID="status" accessibilityLiveRegion="polite" style={s.status}>
              {status}
            </Text>
          </View>
          <Tool
            id="undo"
            name="rotate-ccw"
            label="Deshacer último cambio"
            disabled={!snap?.previous || menu}
            click={() => swap({ current: snap.previous, previous: null })}
          />
          <Tool
            id="options"
            name={menu ? 'x' : 'more-horizontal'}
            label={menu ? 'Volver' : 'Datos del piloto'}
            click={() => {
              show(!menu)
              confirm(false)
              alert('')
              up()
            }}
          />
        </View>
        <ScrollView
          ref={scroll}
          style={{ flex: 1 }}
          contentContainerStyle={s.page}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets={false}
        >
          {!!error && (
            <Text testID="error" accessibilityRole="alert" style={s.error}>
              {error}
            </Text>
          )}
          {menu ? (
            <Card>
              <Title>Datos del piloto</Title>
              <Note>
                Practicá con alias ficticios. Todo se guarda sin cifrar en este dispositivo. Usá la
                flecha para deshacer el último cambio, incluso después de volver a abrir la
                aplicación.
              </Note>
              <Note>Restaurar elimina los cambios y la copia para deshacer.</Note>
              {ask ? (
                <>
                  <Button
                    label="Sí, restaurar ejemplos"
                    testID="restore-ok"
                    onPress={() => swap(example())}
                  />
                  <Button label="Cancelar" secondary onPress={() => confirm(false)} />
                </>
              ) : (
                <Button
                  label="Restaurar ejemplos"
                  testID="restore"
                  secondary
                  onPress={() => confirm(true)}
                />
              )}
            </Card>
          ) : (
            snap && (
              <Product
                key={epoch}
                state={snap.current}
                dispatch={dispatch}
                top={() => {
                  alert('')
                  up()
                }}
              />
            )
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
export default function App() {
  return (
    <SafeAreaProvider>
      <Root />
    </SafeAreaProvider>
  )
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  wrap: { flex: 1, width: '100%', maxWidth: 590, alignSelf: 'center' },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingLeft: 18,
    paddingRight: 10,
    gap: 2,
  },
  logo: {
    height: 40,
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.deep,
    borderRadius: 13,
    marginRight: 9,
  },
  brand: { color: C.ink, fontWeight: '800', letterSpacing: -0.5, fontSize: 20 },
  status: { color: C.muted, fontSize: 12 },
  tool: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  page: { paddingHorizontal: 17, paddingTop: 5, paddingBottom: 40, gap: 13 },
  error: { fontSize: 15, color: C.danger, padding: 14, backgroundColor: '#fff0ed', borderRadius: 14 },
})

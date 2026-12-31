import React from 'react'
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native'
import Feather from '@expo/vector-icons/Feather'
import conf from './identity.json'
export const C = {
  ink: '#192326',
  muted: '#59666b',
  line: '#dfe4e5',
  paper: '#fff',
  danger: '#aa3333',
  ...conf,
}
export function Icon({ name, size = 20, color = C.brand }) {
  return <Feather name={name} size={size} color={color} />
}
export function Title({ children }) {
  return (
    <Text accessibilityRole="header" style={s.title}>
      {children}
    </Text>
  )
}
export function Note({ children }) {
  return <Text style={s.note}>{children}</Text>
}
export function Line({ children }) {
  return <View style={s.line}>{children}</View>
}
export function Card({ children }) {
  return <View style={s.card}>{children}</View>
}
export function Hero({ label, value, hint, icon = C.icon }) {
  return (
    <View style={s.hero}>
      <View
        style={{
          position: 'absolute',
          right: -28,
          bottom: -34,
          transform: [{ rotate: '-14deg' }],
          opacity: 0.1,
        }}
      >
        <Icon name={icon} size={164} color={C.accent} />
      </View>
      <Text style={s.eyebrow}>{label}</Text>
      <Text style={s.value}>{value}</Text>
      {!!hint && <Text style={s.hint}>{hint}</Text>}
    </View>
  )
}
export function Button({ label, onPress, testID, secondary = false, disabled = false, icon }) {
  const color = secondary ? C.brand : C.paper
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        secondary && s.secondary,
        { opacity: disabled ? 0.45 : pressed ? 0.72 : 1 },
      ]}
    >
      {!!icon && <Icon name={icon} size={18} color={color} />}
      <Text style={{ fontWeight: '700', color, fontSize: 16, flexShrink: 1, textAlign: 'center' }}>
        {label}
      </Text>
    </Pressable>
  )
}
export function Field({
  label,
  value,
  onChangeText,
  placeholder = '',
  keyboardType = 'default',
  testID,
  maxLength = 90,
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        testID={testID}
        accessibilityLabel={label}
        style={s.input}
        value={String(value ?? '')}
        onChangeText={onChangeText}
        maxLength={maxLength}
        keyboardType={keyboardType}
        placeholder={placeholder}
        placeholderTextColor="#747c80"
      />
    </View>
  )
}
export function Row({ title, subtitle, right, onPress, testID, icon }) {
  const Box = onPress ? Pressable : View
  return (
    <Box
      testID={testID}
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={onPress ? ({ pressed }) => [s.row, pressed && { backgroundColor: C.tint }] : s.row}
    >
      {!!icon && (
        <View style={s.medal}>
          <Icon name={icon} size={19} />
        </View>
      )}
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={s.rowTitle}>{title}</Text>
        {!!subtitle && <Text style={s.small}>{subtitle}</Text>}
      </View>
      {right != null && <Text style={s.right}>{right}</Text>}
      {!!onPress && <Icon name="chevron-right" size={17} />}
    </Box>
  )
}
const s = StyleSheet.create({
  title: { color: C.ink, fontWeight: '800', fontSize: 23, letterSpacing: -0.65, marginTop: 6 },
  note: { color: C.muted, fontSize: 15, lineHeight: 21 },
  label: { fontWeight: '600', color: C.ink, fontSize: 14 },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  card: {
    backgroundColor: C.paper,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },
  hero: {
    backgroundColor: C.deep,
    borderRadius: 23,
    padding: 21,
    gap: 6,
    overflow: 'hidden',
    minHeight: 148,
    justifyContent: 'center',
  },
  eyebrow: {
    fontWeight: '800',
    color: C.accent,
    fontSize: 12,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  value: {
    fontWeight: '800',
    fontSize: 36,
    letterSpacing: -1.1,
    color: '#fff',
    fontVariant: ['tabular-nums'],
  },
  hint: { color: '#fff', fontSize: 15, lineHeight: 21, opacity: 0.95 },
  button: {
    minHeight: 51,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    paddingHorizontal: 16,
    gap: 8,
    borderRadius: 15,
    backgroundColor: C.brand,
  },
  secondary: { backgroundColor: C.tint, borderColor: C.brand, borderWidth: 1 },
  input: {
    backgroundColor: '#fff',
    paddingVertical: 11,
    paddingHorizontal: 13,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#c9d2d2',
    fontSize: 17,
    color: C.ink,
  },
  row: {
    flexDirection: 'row',
    minHeight: 70,
    alignItems: 'center',
    gap: 11,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: C.line,
    padding: 14,
    borderRadius: 16,
  },
  medal: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.tint,
  },
  rowTitle: { fontSize: 16, fontWeight: '700', color: C.ink },
  small: { color: C.muted, fontSize: 14, lineHeight: 19 },
  right: {
    color: C.brand,
    fontSize: 15,
    fontWeight: '700',
    maxWidth: '38%',
    fontVariant: ['tabular-nums'],
  },
})

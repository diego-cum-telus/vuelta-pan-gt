function initial() {
  return {
    items: [
      {
        id: 'A1',
        name: 'Ruta del Lago',
        loaded: 120,
        trays: 10,
        closed: false,
        traysDue: 0,
        history: [],
      },
      {
        id: 'A2',
        name: 'Ruta de la Terminal',
        loaded: 84,
        trays: 7,
        closed: false,
        traysDue: 0,
        history: [],
      },
      {
        id: 'A3',
        name: 'Ruta del Calvario',
        loaded: 60,
        trays: 5,
        closed: false,
        traysDue: 0,
        history: [],
      },
    ],
  }
}

function isCount(value) {
  return Number.isSafeInteger(value) && value >= 0
}

function isTrimmedText(value) {
  return typeof value === 'string' && value.length > 0 && value === value.trim()
}

function apply(state, action) {
  if (!action || !['add', 'close', 'returnTrays'].includes(action.type)) {
    throw new Error('La operación no es válida.')
  }

  if (action.type === 'add') {
    const item = action.item
    if (!item || !isTrimmedText(item.id) || !isTrimmedText(item.name)) {
      throw new Error('Ingresá un nombre y un código sin espacios al inicio ni al final.')
    }
    if (state.items.some(({ id }) => id === item.id)) {
      throw new Error('Ya existe una ruta con ese código.')
    }
    if (!isCount(item.loaded) || !isCount(item.trays)) {
      throw new Error('Ingresá cantidades enteras de cero o más para el pan y las bandejas.')
    }
    if (
      item.closed !== false ||
      item.traysDue !== 0 ||
      !Array.isArray(item.history) ||
      item.history.length !== 0
    ) {
      throw new Error(
        'La ruta nueva debe estar abierta, sin bandejas pendientes y con el historial vacío.',
      )
    }
    const { id, name, loaded, trays } = item
    return {
      ...state,
      items: [...state.items, { id, name, loaded, trays, closed: false, traysDue: 0, history: [] }],
    }
  }

  const item = state.items.find(({ id }) => id === action.id)
  if (!item) {
    throw new Error('No se encontró la ruta.')
  }

  let updated
  if (action.type === 'close') {
    if (item.closed) {
      throw new Error('Esta ruta ya está cerrada.')
    }
    const { sold, returned, damaged, traysBack } = action
    if (![sold, returned, damaged, traysBack].every(isCount)) {
      throw new Error('Ingresá cantidades enteras de cero o más.')
    }
    if (sold + returned + damaged !== item.loaded) {
      throw new Error('El pan vendido, devuelto y dañado debe sumar el pan cargado.')
    }
    if (traysBack > item.trays) {
      throw new Error('Las bandejas devueltas superan las que salieron.')
    }
    updated = {
      ...item,
      closed: true,
      traysDue: item.trays - traysBack,
      history: [...item.history, { type: 'close', sold, returned, damaged, traysBack }],
    }
  } else {
    const { traysBack } = action
    if (!item.closed) {
      throw new Error('Cerrá la ruta antes de registrar otra devolución.')
    }
    if (!isCount(traysBack) || traysBack === 0 || traysBack > item.traysDue) {
      throw new Error('Ingresá una cantidad de bandejas entre 1 y las pendientes.')
    }
    updated = {
      ...item,
      traysDue: item.traysDue - traysBack,
      history: [...item.history, { type: 'returnTrays', traysBack }],
    }
  }

  return { ...state, items: state.items.map((entry) => (entry === item ? updated : entry)) }
}

module.exports = { initial, apply }

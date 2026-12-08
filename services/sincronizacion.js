import { ref } from 'vue'

import {
    agregarPendiente,
    obtenerPendientes,
    borrarPendiente,
    borrarTodosLosPendientes
} from './db.js'

import {
    crearItem,
    actualizarItem,
    eliminarItem
} from './api.js'

// Lista de pendientes y estado, para mostrarlos en pantalla
export const pendientes = ref([])
export const sincronizando = ref(false)

// Lee los pendientes de IndexedDB
export async function cargarPendientes() {
    pendientes.value = await obtenerPendientes()
}

// Guarda un cambio hecho sin conexión
export async function guardarPendiente(tipo, idItem, datos = null) {
    await agregarPendiente({
        tipo,      // 'crear', 'editar' o 'eliminar'
        idItem,    // id del item en la API (null si es nuevo)
        datos,     // name, description, price, quantity
        fecha: new Date().toISOString()
    })

    await cargarPendientes()
}

// Envía los pendientes a la API, uno por uno y en orden
export async function sincronizarPendientes() {
    if (sincronizando.value || !navigator.onLine) return null

    sincronizando.value = true

    const resultado = {
        enviados: 0,
        rechazados: 0,
        detenido: false
    }

    try {
        const lista = await obtenerPendientes()

        for (const op of lista) {
            try {
                if (op.tipo === 'crear') {
                    await crearItem(op.datos)
                } else if (op.tipo === 'editar') {
                    await actualizarItem(op.idItem, op.datos)
                } else if (op.tipo === 'eliminar') {
                    await eliminarItem(op.idItem)
                }

                // Se envió bien: ya no está pendiente
                await borrarPendiente(op.idLocal)
                resultado.enviados++

            } catch (e) {
                // Red, token o servidor: nos detenemos y lo intentamos después
                if (
                    !e.status ||
                    e.status === 401 ||
                    e.status === 429 ||
                    e.status >= 500
                ) {
                    resultado.detenido = true
                    break
                }

                // La API lo rechazó (400, 404, 422): no tiene caso reintentarlo
                await borrarPendiente(op.idLocal)
                resultado.rechazados++
            }
        }

    } finally {
        await cargarPendientes()
        sincronizando.value = false
    }

    return resultado
}

// Borra todos los pendientes (al cerrar sesión)
export async function descartarPendientes() {
    await borrarTodosLosPendientes()
    await cargarPendientes()
}
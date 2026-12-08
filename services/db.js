import { openDB } from 'idb'

// Abre (o crea) la base de datos "mi-inventario", versión 1
const dbPromesa = openDB('mi-inventario', 1, {
    // Solo se ejecuta la primera vez o cuando cambia la versión
    upgrade(db) {
        db.createObjectStore('pendientes', {
            keyPath: 'idLocal',
            autoIncrement: true
        })
    }
})

// Guarda una operación nueva
export async function agregarPendiente(operacion) {
    const db = await dbPromesa
    return db.add('pendientes', operacion)
}

// Regresa todas las operaciones, en el orden en que se guardaron
export async function obtenerPendientes() {
    const db = await dbPromesa
    return db.getAll('pendientes')
}

// Borra una operación por su idLocal
export async function borrarPendiente(idLocal) {
    const db = await dbPromesa
    return db.delete('pendientes', idLocal)
}

// Borra todas las operaciones
export async function borrarTodosLosPendientes() {
    const db = await dbPromesa
    return db.clear('pendientes')
}
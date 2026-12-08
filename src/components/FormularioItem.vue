
<script setup>
import { ref } from 'vue'
import { crearItem, actualizarItem } from '../../services/api.js'
import { enLinea } from '../../services/conexion.js'
import { guardarPendiente } from '../../services/sincronizacion.js'

// Si recibe un item, el formulario es para editar; si no, para crear
const props = defineProps({
    item: { type: Object, default: null }
})

const emit = defineEmits(['guardado', 'cancelar'])

const editando = props.item !== null

// Los campos empiezan con los datos del item, o vacíos si es nuevo
const nombre = ref(editando ? props.item.name : '')
const descripcion = ref(editando ? (props.item.description || '') : '')
const precio = ref(editando ? Number(props.item.price) : 0)
const cantidad = ref(editando ? props.item.quantity : 0)

const guardando = ref(false)
const error = ref('')
const errores = ref({})

async function guardar() {
    error.value = ''
    errores.value = {}

    // Validación local: sin conexión la API no puede revisar los datos
    if (!nombre.value.trim()) {
        errores.value = { name: ['El nombre es obligatorio'] }
        return
    }

    guardando.value = true

    // Usamos los nombres de campo que pide la API
    const datos = {
        name: nombre.value,
        description: descripcion.value || null,
        price: precio.value,
        quantity: cantidad.value
    }

    try {
        // Sin conexión: guardamos el cambio en IndexedDB
        if (!enLinea.value) {
            await guardarPendiente(
                editando ? 'editar' : 'crear',
                editando ? props.item.id : null,
                datos
            )

            emit('guardado', 'Guardado sin conexión. Se enviará cuando vuelva Internet.')
            return
        }

        // Con conexión: igual que en el Entregable 5
        if (editando) {
            await actualizarItem(props.item.id, datos)
        } else {
            await crearItem(datos)
        }

        emit('guardado', editando ? 'Item actualizado.' : 'Item creado.')

    } catch (e) {
        error.value = e.message
        errores.value = e.detalles || {}

    } finally {
        guardando.value = false
    }
}
</script>

<template>
    <h2>{{ editando ? 'Editar item' : 'Nuevo item' }}</h2>

    <form @submit.prevent="guardar">
    <label for="nombre">Nombre:</label>
    <input v-model="nombre" type="text" />
    <small v-if="errores.name" class="error">{{ errores.name.join(', ') }}</small>

    <label>Descripción (opcional)</label>
    <textarea v-model="descripcion" rows="3"></textarea>
    <small v-if="errores.description">{{ errores.description.join(', ') }}</small>

    <label>Precio</label>
    <input v-model.number="precio" type="number" step="0.01" />
    <small v-if="errores.price">{{ errores.price.join(', ') }}</small>

    <label>Cantidad</label>
    <input v-model.number="cantidad" type="number" step="1" />
    <small v-if="errores.quantity">{{ errores.quantity.join(', ') }}</small>

    <button type="submit" :disabled="guardando">{{ guardando ? 'Guardando...' : 'Guardar' }}</button>
    <button type="button" @click="emit('cancelar')" :disabled="guardando">Cancelar</button>
    </form>

    <p v-if="error">Error: {{ error }}</p>
</template>

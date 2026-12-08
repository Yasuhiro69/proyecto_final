
<script setup>
import { pendientes, sincronizando } from '../../services/sincronizacion.js'
import { enLinea } from '../../services/conexion.js'

const emit = defineEmits(['sincronizar'])

const textos = {
    crear: 'Crear',
    editar: 'Editar',
    eliminar: 'Eliminar'
}

function formatearFecha(fecha) {
    return new Date(fecha).toLocaleString('es-MX')
}
</script>

<template>
    <section v-if="pendientes.length > 0" class="pendientes">
        <h3>Cambios pendientes de enviar ({{ pendientes.length }})</h3>

        <ul>
            <li v-for="op in pendientes" :key="op.idLocal">
                <strong>{{ textos[op.tipo] }}:</strong>
                {{ op.datos?.name || 'Item ' + op.idItem }}
                <small>— {{ formatearFecha(op.fecha) }}</small>
            </li>
        </ul>

        <button
            @click="emit('sincronizar')"
            :disabled="!enLinea || sincronizando"
        >
            {{ sincronizando ? 'Sincronizando...' : 'Sincronizar ahora' }}
        </button>
    </section>
</template>

<style>
.pendientes {
    border: 1px solid #f0ad4e;
    border-radius: 6px;
    padding: 8px 12px;
    margin: 12px 0;
}
</style>

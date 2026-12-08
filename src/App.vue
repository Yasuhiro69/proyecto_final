
<script setup>
import { ref, watch, onMounted } from 'vue'

import LoginForm from './components/LoginForm.vue'
import PerfilUsuario from './components/PerfilUsuario.vue'
import ListaItems from './components/ListaItems.vue'
import DetalleItem from './components/DetalleItem.vue'
import FormularioItem from './components/FormularioItem.vue'
import PendientesSync from './components/PendientesSync.vue'

import { enLinea } from '../services/conexion.js'

import {
  pendientes,
  cargarPendientes,
  sincronizarPendientes,
  descartarPendientes
} from '../services/sincronizacion.js'

const token = ref(localStorage.getItem('token'))
const itemSeleccionado = ref(null)
const mostrarFormulario = ref(false)
const itemEditando = ref(null)
const recargarPerfil = ref(0)
const recargarLista = ref(0)
const mensaje = ref('')

// Envía los pendientes y recarga los datos
async function sincronizar() {
  const resultado = await sincronizarPendientes()

  if (resultado && (resultado.enviados > 0 || resultado.rechazados > 0)) {
    mensaje.value = `Sincronización: ${resultado.enviados} enviados, ${resultado.rechazados} rechazados.`
  }

  if (resultado && resultado.detenido) {
    mensaje.value = 'Algunos cambios no se pudieron enviar. Se intentará de nuevo.'
  }

  recargarPerfil.value++
  recargarLista.value++
}

// Cuando vuelve Internet, sincronizamos
watch(enLinea, (hayConexion) => {
  if (hayConexion && token.value) {
    sincronizar()
  }
})

// Al abrir la app, por si quedaron pendientes de la última vez
onMounted(async () => {
  await cargarPendientes()

  if (token.value && enLinea.value && pendientes.value.length > 0) {
    sincronizar()
  }
})

function alIniciarSesion(nuevoToken) {
  token.value = nuevoToken
}

async function alCerrarSesion() {
  if (pendientes.value.length > 0) {
    const seguro = confirm(
      `Tienes ${pendientes.value.length} cambios sin enviar. Si cierras sesión se perderán. ¿Continuar?`
    )

    if (!seguro) return
  }

  await descartarPendientes()

  localStorage.removeItem('token')

  // Borra las respuestas guardadas de la API para que nadie más las vea
  if ('caches' in window) {
    caches.delete('api-rubrika')
  }

  token.value = null
  itemSeleccionado.value = null
  mensaje.value = ''
  cerrarFormulario()
}

function verDetalle(id) {
  itemSeleccionado.value = id
}

function volverALista() {
  itemSeleccionado.value = null
}

function nuevoItem() {
  itemEditando.value = null
  mostrarFormulario.value = true
}

function editarItem(item) {
  itemEditando.value = item
  mostrarFormulario.value = true
}

function cerrarFormulario() {
  mostrarFormulario.value = false
  itemEditando.value = null
}

function alGuardar(texto) {
  cerrarFormulario()
  mensaje.value = texto
  recargarPerfil.value++
}

function alEliminar() {
  recargarPerfil.value++
}
</script>

<template>
  <p v-if="!enLinea" class="aviso-offline">
    Sin conexión. Estás viendo los últimos datos guardados.
  </p>

  <p v-if="mensaje" class="mensaje">
    {{ mensaje }}
  </p>

  <template v-if="token">
    <PerfilUsuario
      :key="recargarPerfil"
      @sesion-cerrada="alCerrarSesion"
    />

    <PendientesSync @sincronizar="sincronizar" />

    <FormularioItem
      v-if="mostrarFormulario"
      :item="itemEditando"
      @guardado="alGuardar"
      @cancelar="cerrarFormulario"
    />

    <DetalleItem
      v-else-if="itemSeleccionado"
      :id="itemSeleccionado"
      @volver="volverALista"
    />

    <ListaItems
      v-else
      :key="recargarLista"
      @ver-detalle="verDetalle"
      @nuevo="nuevoItem"
      @editar="editarItem"
      @eliminado="alEliminar"
    />
  </template>

  <LoginForm
    v-else
    @sesion-iniciada="alIniciarSesion"
  />
</template>

<style>
.aviso-offline {
  background-color: #fff3cd;
  color: #664d03;
  padding: 8px 12px;
  border-radius: 6px;
}

.mensaje {
  background: #d1e7dd;
  color: #0f5132;
  padding: 8px 12px;
  border-radius: 6px;
}
</style>

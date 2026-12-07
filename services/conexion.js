import { ref }from 'vue'

// true si hay Internet, false si no
export const enLinea = ref(navigator.onLine)

//El navegador avisa cuando cambia la conexion
window.addEventListener('online', () => {
    enLinea.value = true
})

window.addEventListener('offline', () => {
    enLinea.value = false
})
import { createApp } from 'vue'
import App from './App.vue'
import vuetify from './plugins/vuetify'
import { createAppRouter } from './router'
import './styles/main.css'

createApp(App).use(createAppRouter()).use(vuetify).mount('#app')

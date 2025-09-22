import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import App from './App.vue'
import './styles/main.css'
import './styles/app.css'
import './styles/dashboard.css'
import './styles/upload.css'
import './styles/file-manager.css'
import './styles/statistics.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app') 
import { createApp } from 'vue'
import './style.css'
import App from './App.vue'

// On local dev, inject a mock __EPZR_CONFIG__ so the app boots without Frappe
if (typeof window !== 'undefined' && !window.__EPZR_CONFIG__) {
  window.__EPZR_CONFIG__ = {
    user: 'Administrator',
    full_name: 'Abdallah Al-Mansoori',
    user_roles: ['System Manager', 'HR Manager', 'Employee'],
    csrf_token: 'dev-mock-csrf-token',
    site_url: 'http://localhost:5173',
    is_frappe: false, // tells erpnext.js to use mock data
  };
}

createApp(App).mount('#app')

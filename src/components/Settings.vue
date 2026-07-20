<template>
  <div class="settings-view">
    <!-- Header -->
    <div class="view-header">
      <div>
        <h1 class="text-gradient">Settings & Integration</h1>
        <p class="text-muted">Configure ERPNext API bindings, system preferences, and environments</p>
      </div>
    </div>

    <div class="settings-layout">
      <!-- Left: ERPNext Server config -->
      <div class="glass-panel settings-card">
        <h3 class="card-title text-gradient">ERPNext Integration Settings</h3>
        <p class="text-muted text-sm mb-4">
          Connect this Vue frontend dashboard to your ERPNext instance. Transactions, room statuses, and animal care logs will sync directly with your ERP modules.
        </p>

        <form @submit.prevent="saveSettings">
          <!-- Live Toggle -->
          <div class="toggle-group mb-4">
            <div class="toggle-meta">
              <span class="toggle-label font-semibold">Enable Live ERPNext Sync</span>
              <span class="text-xs text-muted">When off, the app runs in full Mock Data mode for demoing.</span>
            </div>
            <label class="switch">
              <input type="checkbox" v-model="config.useLive" />
              <span class="slider round"></span>
            </label>
          </div>

          <div class="form-group">
            <label>ERPNext Base Host URL</label>
            <input 
              type="url" 
              v-model="config.host" 
              class="form-control" 
              placeholder="e.g. https://erp.emiratesparkzoo.com" 
              :required="config.useLive"
            />
          </div>

          <div class="form-row">
            <div class="form-group half">
              <label>API Key</label>
              <input 
                type="text" 
                v-model="config.apiKey" 
                class="form-control" 
                placeholder="Paste API Key" 
                :required="config.useLive"
              />
            </div>
            <div class="form-group half">
              <label>API Secret</label>
              <input 
                type="password" 
                v-model="config.apiSecret" 
                class="form-control" 
                placeholder="Paste API Secret" 
                :required="config.useLive"
              />
            </div>
          </div>

          <!-- Connection test indicator -->
          <div v-if="testResult" class="test-banner" :class="{ success: testSuccess }">
            {{ testResult }}
          </div>

          <div class="action-buttons">
            <button 
              type="button" 
              class="btn btn-secondary" 
              @click="testConnection" 
              :disabled="testing || !config.host"
            >
              {{ testing ? 'Testing Connection...' : 'Test Connection' }}
            </button>
            <button type="submit" class="btn btn-primary">
              Save Configuration
            </button>
          </div>
        </form>
      </div>

      <!-- Right: System Preferences & Reset -->
      <div class="right-column">
        <!-- Visual preferences -->
        <div class="glass-panel settings-card mb-4">
          <h3 class="card-title text-gradient">Visual Preferences</h3>
          <p class="text-muted text-sm mb-4">Customize the appearance of the dashboard interface.</p>
          
          <div class="toggle-group">
            <div class="toggle-meta">
              <span class="toggle-label font-semibold">Light Theme Mode</span>
              <span class="text-xs text-muted">Switch color schemes from Jungle Dark to Clean Light.</span>
            </div>
            <label class="switch">
              <input type="checkbox" v-model="isLightTheme" @change="toggleTheme" />
              <span class="slider round"></span>
            </label>
          </div>
        </div>

        <!-- Local DB Reset -->
        <div class="glass-panel settings-card border-red">
          <h3 class="card-title text-red">Developer & Sandbox Controls</h3>
          <p class="text-muted text-sm mb-4">
            Reset local mock databases back to default data arrays. This will erase all guest bookings and tickets added locally.
          </p>

          <button class="btn btn-danger w-full justify-center" @click="resetMockDatabase">
            <TrashIcon size="16" /> Reset Mock Sandbox Database
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { erpnextService } from '../services/erpnext';
import { Trash2 as TrashIcon } from 'lucide-vue-next';

export default {
  name: 'Settings',
  components: {
    TrashIcon
  },
  setup() {
    const config = ref({
      host: '',
      apiKey: '',
      apiSecret: '',
      useLive: false
    });

    const isLightTheme = ref(false);
    const testing = ref(false);
    const testResult = ref('');
    const testSuccess = ref(false);

    const loadConfig = () => {
      config.value = erpnextService.getConfig();
      
      // Determine theme
      const currentTheme = document.documentElement.getAttribute('data-theme');
      isLightTheme.value = currentTheme === 'light';
    };

    const saveSettings = () => {
      erpnextService.saveConfig(
        config.value.host,
        config.value.apiKey,
        config.value.apiSecret,
        config.value.useLive
      );
      alert("Settings saved successfully!");
      window.location.reload(); // reload components to reflect config
    };

    const testConnection = async () => {
      testing.value = true;
      testResult.value = '';
      testSuccess.value = false;
      try {
        const msg = await erpnextService.testConnection(
          config.value.host,
          config.value.apiKey,
          config.value.apiSecret
        );
        testResult.value = `Successfully verified: ${msg}`;
        testSuccess.value = true;
      } catch (err) {
        testResult.value = `Connection failed: ${err.message}`;
        testSuccess.value = false;
      } finally {
        testing.value = false;
      }
    };

    const toggleTheme = () => {
      const theme = isLightTheme.value ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem('epz_dashboard_theme', theme);
    };

    const resetMockDatabase = () => {
      if (confirm("Are you sure you want to reset the mock database? All local updates will be deleted.")) {
        localStorage.removeItem('epz_mock_bookings');
        localStorage.removeItem('epz_mock_tickets');
        localStorage.removeItem('epz_mock_animals');
        alert("Mock sandbox reset complete. App will reload.");
        window.location.reload();
      }
    };

    onMounted(() => {
      loadConfig();
    });

    return {
      config,
      isLightTheme,
      testing,
      testResult,
      testSuccess,
      saveSettings,
      testConnection,
      toggleTheme,
      resetMockDatabase
    };
  }
};
</script>

<style scoped>
.settings-view {
  padding: 2rem;
}

.view-header {
  margin-bottom: 2rem;
}

.settings-layout {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

@media (min-width: 1024px) {
  .settings-layout {
    flex-direction: row;
    align-items: flex-start;
  }
}

.settings-card {
  flex: 1;
  padding: 2rem;
}

.right-column {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.card-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.text-red {
  color: var(--status-error);
}

.border-red {
  border-color: rgba(245, 101, 101, 0.2);
}

.mb-4 { margin-bottom: 1rem; }
.mt-2 { margin-top: 0.5rem; }

/* Switch Toggle Styling */
.toggle-group {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background-color: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: 10px;
}

.toggle-meta {
  display: flex;
  flex-direction: column;
}

.toggle-label {
  font-size: 0.9rem;
}

/* Switch element */
.switch {
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
}

.switch input { 
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--border-color);
  border: 1px solid var(--text-muted);
  transition: .3s;
}

.slider:before {
  position: absolute;
  content: "";
  height: 16px;
  width: 16px;
  left: 3px;
  bottom: 3px;
  background-color: var(--text-primary);
  transition: .3s;
}

input:checked + .slider {
  background-color: var(--accent-green-light);
  border-color: var(--accent-green);
}

input:checked + .slider:before {
  transform: translateX(20px);
  background-color: var(--accent-green);
}

.slider.round {
  border-radius: 34px;
}

.slider.round:before {
  border-radius: 50%;
}

/* Form layout overrides */
.form-row {
  display: flex;
  gap: 1rem;
}

.half {
  flex: 1;
}

.test-banner {
  padding: 0.75rem 1rem;
  margin-bottom: 1.25rem;
  background-color: var(--status-error-bg);
  border: 1px solid var(--status-error);
  color: var(--status-error);
  border-radius: 8px;
  font-size: 0.85rem;
}

.test-banner.success {
  background-color: var(--status-success-bg);
  border-color: var(--status-success);
  color: var(--status-success);
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1.5rem;
}

.btn-danger {
  background-color: var(--status-error-bg);
  border-color: rgba(245, 101, 101, 0.2);
  color: var(--status-error);
}

.btn-danger:hover {
  background-color: var(--status-error);
  color: white;
}

.w-full { width: 100%; }
</style>

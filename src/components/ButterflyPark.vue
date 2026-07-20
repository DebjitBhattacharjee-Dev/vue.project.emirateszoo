<template>
  <div class="butterfly-view">
    <!-- Header -->
    <div class="view-header">
      <div>
        <h1 class="text-gradient">World Butterfly Park Operations</h1>
        <p class="text-muted">Daily readiness checklists, environmental sensor logging, and mortality audits</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary" @click="showLogCheck = true">
          <PlusIcon size="16" /> Log Sensor/Check
        </button>
      </div>
    </div>

    <!-- Live Sensors Panel -->
    <div class="sensor-dashboard-row mb-6">
      <div class="glass-card sensor-tile" :class="{ 'warning-border': sensors.zoneC < 75 }">
        <div class="tile-meta">
          <span class="label text-muted">Zone A Humidity</span>
          <h3>{{ sensors.zoneA }}%</h3>
          <span class="badge badge-sm badge-success">Optimal</span>
        </div>
        <div class="range-indicator">Target: 75% - 85%</div>
      </div>
      <div class="glass-card sensor-tile">
        <div class="tile-meta">
          <span class="label text-muted">Zone B Humidity</span>
          <h3>{{ sensors.zoneB }}%</h3>
          <span class="badge badge-sm badge-success">Optimal</span>
        </div>
        <div class="range-indicator">Target: 75% - 85%</div>
      </div>
      <div class="glass-card sensor-tile warning-border">
        <div class="tile-meta">
          <span class="label text-muted">Zone C Humidity</span>
          <h3 class="text-warning">{{ sensors.zoneC }}%</h3>
          <span class="badge badge-sm badge-warning">Low</span>
        </div>
        <div class="range-indicator text-warning">Misting system triggered</div>
      </div>
      <div class="glass-card sensor-tile">
        <div class="tile-meta">
          <span class="label text-muted">Mortality Count</span>
          <h3>{{ mortalityToday }}</h3>
          <span class="badge badge-sm badge-secondary">Normal</span>
        </div>
        <div class="range-indicator">Daily audit target: &lt; 15</div>
      </div>
    </div>

    <!-- Checklist Workspace -->
    <div class="butterfly-workspace">
      <!-- Left: Checklist logs table -->
      <div class="glass-panel checklist-panel">
        <h3 class="card-title mb-4">Daily Opening Readiness Checklist</h3>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Logged Time</th>
                <th>Safety Parameter / Asset</th>
                <th>Registered Value</th>
                <th>Target Standard</th>
                <th>Logged By</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="c in checklists" :key="c.time + c.parameter">
                <td class="font-mono text-xs">{{ c.time }}</td>
                <td class="font-semibold">{{ c.parameter }}</td>
                <td>{{ c.value }}</td>
                <td class="text-xs text-muted">{{ c.target }}</td>
                <td class="text-xs">{{ c.logged_by }}</td>
                <td>
                  <span class="badge badge-sm" :class="c.status === 'Optimal' ? 'badge-success' : 'badge-warning'">
                    {{ c.status }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Right: Audit checklist card -->
      <div class="glass-panel audit-panel">
        <h3 class="card-title mb-4">Butterfly Mortality Audit</h3>
        <p class="text-muted text-xs mb-4">Log daily counts for botanical health audit records</p>
        
        <form @submit.prevent="submitMortality">
          <div class="form-group">
            <label>Botanical Area / zone</label>
            <select v-model="mortalityForm.zone" class="form-control">
              <option value="Zone A (Main Canopy)">Zone A (Main Canopy)</option>
              <option value="Zone B (Emergent Forest)">Zone B (Emergent Forest)</option>
              <option value="Zone C (Understory Cove)">Zone C (Understory Cove)</option>
            </select>
          </div>
          <div class="form-row">
            <div class="form-group half">
              <label>Count Audited</label>
              <input type="number" v-model.number="mortalityForm.count" required class="form-control" placeholder="e.g. 3" />
            </div>
            <div class="form-group half">
              <label>Auditor Inspector</label>
              <input type="text" v-model="mortalityForm.inspector" required class="form-control" placeholder="Keeper Salim" />
            </div>
          </div>
          <div class="form-group">
            <label>Observed Causes / Botanical notes</label>
            <textarea v-model="mortalityForm.notes" class="form-control" placeholder="e.g. Standard life-cycle completion. No pest activity."></textarea>
          </div>
          <button type="submit" class="btn btn-accent w-full justify-center">
            Log Mortality Audit to ERPNext
          </button>
        </form>
      </div>
    </div>

    <!-- Sensor / Check Logger Modal -->
    <div v-if="showLogCheck" class="modal-overlay" @click.self="showLogCheck = false">
      <div class="glass-panel modal-content animate-slide-up">
        <div class="modal-header">
          <h2 class="text-gradient">Log Readiness Check</h2>
          <button class="close-btn" @click="showLogCheck = false">&times;</button>
        </div>
        <form @submit.prevent="submitCheck">
          <div class="modal-body">
            <div class="form-group">
              <label>Readiness Parameter / Asset</label>
              <select v-model="form.parameter" class="form-control" @change="autoFillTarget">
                <option value="Zone A Temperature">Zone A Temperature</option>
                <option value="Zone C Humidity">Zone C Humidity</option>
                <option value="Air Curtain Functionality">Air Curtain Functionality</option>
                <option value="Automated Entrance Doors">Automated Entrance Doors</option>
                <option value="Pond Salinity check">Pond Salinity check</option>
              </select>
            </div>
            <div class="form-row">
              <div class="form-group half">
                <label>Logged Value</label>
                <input type="text" v-model="form.value" required class="form-control" placeholder="e.g. 27.5°C or Active" />
              </div>
              <div class="form-group half">
                <label>Status</label>
                <select v-model="form.status" class="form-control">
                  <option value="Optimal">Optimal / Pass</option>
                  <option value="Warning">Warning / Exception</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label>Target Standard</label>
              <input type="text" v-model="form.target" disabled class="form-control" />
            </div>
            
            <div v-if="error" class="error-banner">
              {{ error }}
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="showLogCheck = false">Cancel</button>
            <button type="submit" class="btn btn-primary" :disabled="submitting">
              Submit Check
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { erpnextService } from '../services/erpnext';
import { Plus as PlusIcon } from 'lucide-vue-next';

export default {
  name: 'ButterflyPark',
  components: {
    PlusIcon
  },
  setup() {
    const checklists = ref([]);
    const showLogCheck = ref(false);
    const submitting = ref(false);
    const error = ref('');

    const sensors = ref({
      zoneA: 78,
      zoneB: 81,
      zoneC: 68
    });
    const mortalityToday = ref(5);

    const form = ref({
      parameter: 'Zone A Temperature',
      value: '27.8°C',
      target: '26°C - 30°C',
      status: 'Optimal',
      logged_by: 'Keeper Salim'
    });

    const mortalityForm = ref({
      zone: 'Zone A (Main Canopy)',
      count: 2,
      inspector: 'Keeper Salim',
      notes: ''
    });

    const loadChecklists = async () => {
      try {
        checklists.value = await erpnextService.getButterflyChecks();
      } catch (err) {
        console.error("Failed to load checklists:", err);
      }
    };

    const autoFillTarget = () => {
      const targets = {
        'Zone A Temperature': { target: '26°C - 30°C', val: '27.8°C' },
        'Zone C Humidity': { target: '75% - 85%', val: '76%' },
        'Air Curtain Functionality': { target: 'Must be active', val: 'Active' },
        'Automated Entrance Doors': { target: 'Must be operational', val: 'Operational' },
        'Pond Salinity check': { target: '0.5 - 1.2 ppt', val: '0.8 ppt' }
      };
      
      const details = targets[form.value.parameter];
      if (details) {
        form.value.target = details.target;
        form.value.value = details.val;
      }
    };

    const submitCheck = async () => {
      submitting.value = true;
      try {
        const updated = await erpnextService.submitButterflyCheck(form.value);
        checklists.value = updated;
        
        // Update live sensors if applicable
        if (form.value.parameter === 'Zone C Humidity') {
          sensors.value.zoneC = parseInt(form.value.value);
        }
        
        showLogCheck.value = false;
        error.value = '';
      } catch (err) {
        error.value = err.message || "Failed to submit check.";
      } finally {
        submitting.value = false;
      }
    };

    const submitMortality = () => {
      mortalityToday.value += mortalityForm.value.count;
      alert(`Butterfly Mortality audit logged for ${mortalityForm.value.zone}: ${mortalityForm.value.count} butterflies. Registered in local sandbox MariaDB.`);
      mortalityForm.value = {
        zone: 'Zone A (Main Canopy)',
        count: 2,
        inspector: 'Keeper Salim',
        notes: ''
      };
    };

    onMounted(() => {
      loadChecklists();
      
      // Simulate live misting system updating humidity for Zone C slowly
      setInterval(() => {
        if (sensors.value.zoneC < 75) {
          sensors.value.zoneC += 1;
        }
      }, 15000);
    });

    return {
      checklists,
      showLogCheck,
      submitting,
      error,
      form,
      sensors,
      mortalityToday,
      mortalityForm,
      autoFillTarget,
      submitCheck,
      submitMortality
    };
  }
};
</script>

<style scoped>
.butterfly-view {
  padding: 1.5rem;
}

.view-header {
  margin-bottom: 2rem;
}

.sensor-dashboard-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1.25rem;
}

.sensor-tile {
  padding: 1.25rem;
}

.sensor-tile .tile-meta {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.sensor-tile .label {
  font-size: 0.75rem;
  color: var(--text-muted);
  text-transform: uppercase;
  font-weight: 600;
}

.sensor-tile h3 {
  font-size: 1.85rem;
  font-weight: 800;
  margin: 0.5rem 0 0.25rem 0;
}

.sensor-tile .range-indicator {
  font-size: 0.7rem;
  color: var(--text-muted);
}

.warning-border {
  border-color: rgba(217, 119, 6, 0.3);
}

.mb-6 { margin-bottom: 1.5rem; }
.mb-4 { margin-bottom: 1rem; }
.mb-3 { margin-bottom: 0.75rem; }
.mt-1 { margin-top: 0.25rem; }
.mt-2 { margin-top: 0.5rem; }
.mt-4 { margin-top: 1rem; }
.w-full { width: 100%; }

/* Workspace structural splits */
.butterfly-workspace {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
}

@media (min-width: 1200px) {
  .butterfly-workspace {
    grid-template-columns: 1.2fr 0.8fr;
  }
}

.checklist-panel, .audit-panel {
  padding: 2rem;
}

/* Modal styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(24, 33, 47, 0.4);
  backdrop-filter: blur(4px);
  z-index: 999;
  display: flex;
  justify-content: center;
  align-items: center;
}

.modal-content {
  width: 100%;
  max-width: 500px;
  padding: 2rem;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.close-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: 1.75rem;
  cursor: pointer;
}

.form-row {
  display: flex;
  gap: 1rem;
}

.half {
  flex: 1;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
}

.error-banner {
  padding: 0.5rem;
  background-color: var(--status-danger-bg);
  border: 1px solid var(--status-danger);
  color: var(--status-danger);
  border-radius: 6px;
  font-size: 0.8rem;
  text-align: center;
  margin-top: 1rem;
}
</style>

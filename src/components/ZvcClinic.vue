<template>
  <div class="zvc-view">
    <!-- Header -->
    <div class="view-header">
      <div>
        <h1 class="text-gradient">ZVC Veterinary Centre</h1>
        <p class="text-muted">Clinic registrations, patient consulting queue, pharmacy inventory, and Pet Hotel tracking</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary" @click="showAddAppointment = true">
          <PlusIcon size="16" /> Book Appointment
        </button>
      </div>
    </div>

    <!-- Clinic Overview metrics -->
    <div class="zvc-metrics mb-6">
      <div class="glass-card stat-mini">
        <span class="label text-muted">Appointments Today</span>
        <h3>{{ clinic.appointments.length }}</h3>
        <span class="sub text-blue">2 Checked In | 1 Consulting</span>
      </div>
      <div class="glass-card stat-mini">
        <span class="label text-muted">Pet Hotel Occupancy</span>
        <h3>{{ clinic.petHotel.occupied }} / {{ clinic.petHotel.total }}</h3>
        <div class="mini-progress"><div class="fill" :style="{ width: (clinic.petHotel.occupied / clinic.petHotel.total * 100) + '%' }"></div></div>
      </div>
      <div class="glass-card stat-mini">
        <span class="label text-muted">Pharmacy Alerts</span>
        <h3 class="text-danger">2 Items</h3>
        <span class="sub text-danger">Reorder thresholds breached</span>
      </div>
    </div>

    <!-- Clinic Workspace layout -->
    <div class="zvc-workspace">
      <!-- Left: Admissions appointments table -->
      <div class="glass-panel queue-panel">
        <h3 class="card-title mb-4">Patient Check-In & Consultation Queue</h3>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Appt ID</th>
                <th>Pet Patient</th>
                <th>Client Guest</th>
                <th>Veterinarian</th>
                <th>Reason / Treatment</th>
                <th>Time</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="app in clinic.appointments" :key="app.id">
                <td class="font-mono text-gradient font-bold text-xs">{{ app.id }}</td>
                <td>
                  <div class="pet-cell font-semibold">
                    <span class="pet-icon">{{ getPetIcon(app.pet) }}</span>
                    {{ app.pet }}
                  </div>
                </td>
                <td class="text-sm">{{ app.customer }}</td>
                <td class="text-sm font-semibold">{{ app.doctor }}</td>
                <td class="text-xs text-muted">{{ app.treatment }}</td>
                <td class="text-xs font-mono font-semibold">{{ app.time }}</td>
                <td>
                  <span class="badge" :class="getApptStatusClass(app.status)">{{ app.status }}</span>
                </td>
                <td>
                  <button 
                    v-if="app.status === 'Scheduled'" 
                    class="btn btn-sm btn-primary" 
                    @click="checkInPet(app.id)"
                  >
                    Check In
                  </button>
                  <span v-else class="text-muted text-xs font-semibold">Admitted</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Right: Pharmacy Inventory & Pet Hotel details -->
      <div class="right-column">
        <!-- Pharmacy alert ledger -->
        <div class="glass-panel pharmacy-panel mb-6">
          <h3 class="card-title mb-4">Pharmacy & Vaccine Stock Alerts</h3>
          <div class="inventory-list">
            <div v-for="item in clinic.inventory" :key="item.item" class="inventory-item glass-panel mb-3">
              <div class="item-meta">
                <span class="item-name font-semibold text-sm">{{ item.item }}</span>
                <span class="badge badge-sm" :class="item.status === 'Critical Low' ? 'badge-danger' : 'badge-warning'">
                  {{ item.status }}
                </span>
              </div>
              <div class="stock-progress mt-2">
                <div class="progress-bar">
                  <div 
                    class="fill" 
                    :class="item.status === 'Critical Low' ? 'fill-danger' : 'fill-warning'"
                    :style="{ width: Math.min(100, (item.stock / item.threshold * 100)) + '%' }"
                  ></div>
                </div>
                <div class="stock-values text-xs text-muted mt-1">
                  <span>Current: <strong>{{ item.stock }}</strong></span>
                  <span>Safety Threshold: <strong>{{ item.threshold }}</strong></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Pet Hotel widget -->
        <div class="glass-panel pethotel-panel">
          <h3 class="card-title mb-4">Pet Hotel Suite Roster</h3>
          <div class="hotel-info">
            <div class="gauge-container">
              <svg viewBox="0 0 100 50" class="gauge">
                <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="var(--border-color)" stroke-width="8" stroke-linecap="round" />
                <path 
                  d="M 10 50 A 40 40 0 0 1 90 50" 
                  fill="none" 
                  stroke="var(--accent-primary)" 
                  stroke-width="8" 
                  stroke-linecap="round" 
                  stroke-dasharray="126" 
                  :stroke-dashoffset="126 - (126 * (clinic.petHotel.occupied / clinic.petHotel.total))" 
                />
                <text x="50" y="45" class="gauge-num font-bold text-center" text-anchor="middle">
                  {{ Math.round((clinic.petHotel.occupied / clinic.petHotel.total * 100)) }}%
                </text>
              </svg>
            </div>
            <div class="hotel-details text-xs text-muted mt-4">
              <p>Reserved suites: <strong>{{ clinic.petHotel.occupied }} / {{ clinic.petHotel.total }}</strong></p>
              <p>Rooms undergoing sanitize maintenance: <strong>2</strong></p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Booking Modal -->
    <div v-if="showAddAppointment" class="modal-overlay" @click.self="showAddAppointment = false">
      <div class="glass-panel modal-content animate-slide-up">
        <div class="modal-header">
          <h2 class="text-gradient">Book Vet Consultation</h2>
          <button class="close-btn" @click="showAddAppointment = false">&times;</button>
        </div>
        <form @submit.prevent="submitAppointment">
          <div class="modal-body">
            <div class="form-group">
              <label>Client Full Name</label>
              <input type="text" v-model="form.customer" required class="form-control" placeholder="e.g. Fatima Al-Kamali" />
            </div>
            <div class="form-row">
              <div class="form-group half">
                <label>Pet Name & Species</label>
                <input type="text" v-model="form.pet" required class="form-control" placeholder="e.g. Rex (German Shepherd)" />
              </div>
              <div class="form-group half">
                <label>Assigned Veterinarian</label>
                <select v-model="form.doctor" class="form-control">
                  <option value="Dr. Maria Thorne">Dr. Maria Thorne</option>
                  <option value="Dr. James Lee">Dr. James Lee</option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group half">
                <label>Time Slot</label>
                <input type="text" v-model="form.time" required class="form-control" placeholder="e.g. 04:30 PM" />
              </div>
              <div class="form-group half">
                <label>Treatment Reason</label>
                <input type="text" v-model="form.treatment" required class="form-control" placeholder="e.g. Annual vaccination" />
              </div>
            </div>
            
            <div v-if="error" class="error-banner">
              {{ error }}
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="showAddAppointment = false">Cancel</button>
            <button type="submit" class="btn btn-primary" :disabled="submitting">
              {{ submitting ? 'Syncing ZVC Modules...' : 'Register Booking' }}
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
  name: 'ZvcClinic',
  components: {
    PlusIcon
  },
  setup() {
    const clinic = ref({
      appointments: [],
      inventory: [],
      petHotel: { occupied: 0, total: 10 }
    });
    
    const showAddAppointment = ref(false);
    const submitting = ref(false);
    const error = ref('');

    const form = ref({
      customer: '',
      pet: '',
      doctor: 'Dr. Maria Thorne',
      treatment: '',
      time: ''
    });

    const loadClinic = async () => {
      try {
        clinic.value = await erpnextService.getZvcClinic();
      } catch (err) {
        console.error("Failed to load ZVC clinic data:", err);
      }
    };

    const getPetIcon = (petName) => {
      const lower = petName.toLowerCase();
      if (lower.includes('dog') || lower.includes('rex')) return '🐕';
      if (lower.includes('cat') || lower.includes('mimi')) return '🐈';
      if (lower.includes('parrot') || lower.includes('coco') || lower.includes('bird')) return '🦜';
      return '🐾';
    };

    const getApptStatusClass = (status) => {
      switch (status) {
        case 'In Consultation': return 'badge-warning';
        case 'Checked In': return 'badge-info';
        case 'Scheduled': return 'badge-secondary';
        default: return 'badge-success';
      }
    };

    const checkInPet = async (id) => {
      try {
        const updated = await erpnextService.checkInZvcPet(id);
        clinic.value = updated;
      } catch (err) {
        alert("Failed to check in: " + err.message);
      }
    };

    const submitAppointment = async () => {
      submitting.value = true;
      error.value = '';
      try {
        const updated = await erpnextService.registerZvcAppointment(form.value);
        clinic.value = updated;
        
        // Reset form and close
        form.value = {
          customer: '',
          pet: '',
          doctor: 'Dr. Maria Thorne',
          treatment: '',
          time: ''
        };
        showAddAppointment.value = false;
      } catch (err) {
        error.value = err.message || "Failed to book appointment.";
      } finally {
        submitting.value = false;
      }
    };

    onMounted(() => {
      // Set default time slot
      const nextSlot = new Date();
      nextSlot.setHours(nextSlot.getHours() + 1);
      form.value.time = nextSlot.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      loadClinic();
    });

    return {
      clinic,
      showAddAppointment,
      submitting,
      error,
      form,
      getPetIcon,
      getApptStatusClass,
      checkInPet,
      submitAppointment
    };
  }
};
</script>

<style scoped>
.zvc-view {
  padding: 1.5rem;
}

.view-header {
  margin-bottom: 2rem;
}

.zvc-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1.25rem;
}

.stat-mini {
  padding: 1.25rem;
}

.stat-mini h3 {
  font-size: 1.85rem;
  font-weight: 800;
  margin: 0.25rem 0;
}

.stat-mini .label {
  font-size: 0.75rem;
  color: var(--text-muted);
  text-transform: uppercase;
  font-weight: 600;
}

.stat-mini .sub {
  font-size: 0.75rem;
  font-weight: 600;
}

.mini-progress {
  width: 100%;
  height: 4px;
  background-color: var(--border-color);
  border-radius: 2px;
  overflow: hidden;
  margin-top: 0.5rem;
}

.mini-progress .fill {
  height: 100%;
  background-color: var(--accent-primary);
}

.mb-6 { margin-bottom: 1.5rem; }
.mb-4 { margin-bottom: 1rem; }
.mb-3 { margin-bottom: 0.75rem; }
.mt-1 { margin-top: 0.25rem; }
.mt-2 { margin-top: 0.5rem; }
.mt-4 { margin-top: 1rem; }
.border-top { border-top: 1px solid var(--border-color); }

/* Workspace structural grid */
.zvc-workspace {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
}

@media (min-width: 1200px) {
  .zvc-workspace {
    grid-template-columns: 1.2fr 0.8fr;
  }
}

.queue-panel, .pharmacy-panel, .pethotel-panel {
  padding: 2rem;
}

.right-column {
  display: flex;
  flex-direction: column;
}

.pet-cell {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.pet-icon {
  font-size: 1.25rem;
}

/* Inventory Item Alerts */
.inventory-list {
  display: flex;
  flex-direction: column;
}

.inventory-item {
  padding: 1rem;
  background-color: var(--bg-secondary);
}

.inventory-item .item-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stock-progress .progress-bar {
  width: 100%;
  height: 6px;
  background-color: var(--bg-tertiary);
  border-radius: 4px;
  overflow: hidden;
}

.stock-progress .fill {
  height: 100%;
}

.stock-progress .fill-danger { background-color: var(--status-danger); }
.stock-progress .fill-warning { background-color: var(--status-warning); }

.stock-values {
  display: flex;
  justify-content: space-between;
}

/* Pet Hotel Gauge circular SVG */
.hotel-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.5rem 0;
}

.gauge-container {
  width: 150px;
  position: relative;
}

.gauge {
  width: 100%;
  overflow: visible;
}

.gauge-num {
  font-size: 14px;
  fill: var(--text-primary);
  font-family: var(--font-sans);
}

.hotel-details {
  text-align: center;
}

/* Modal styling */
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

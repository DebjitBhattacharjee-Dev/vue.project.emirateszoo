<template>
  <div class="crm-view">
    <!-- Header -->
    <div class="view-header">
      <div>
        <h1 class="text-gradient">CRM & Guest Happiness</h1>
        <p class="text-muted">Manage guest leads, inquiries, CallGear call logs, and sales pipelines</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary" @click="showAddLead = true">
          <PlusIcon size="16" /> Register Lead
        </button>
      </div>
    </div>

    <!-- Agent Metrics Row -->
    <div class="crm-metrics-grid mb-6">
      <div class="glass-card stat-mini">
        <span class="label text-muted">Leads Assigned Today</span>
        <h3>{{ leads.length }}</h3>
        <span class="sub text-blue">4 Hot Leads</span>
      </div>
      <div class="glass-card stat-mini">
        <span class="label text-muted">Calls Completed</span>
        <h3>12</h3>
        <span class="sub text-green">CallGear logs synced</span>
      </div>
      <div class="glass-card stat-mini">
        <span class="label text-muted">Meta Ads Inquiries</span>
        <h3>8</h3>
        <span class="sub text-warning">Pending response</span>
      </div>
      <div class="glass-card stat-mini">
        <span class="label text-muted">Personal Conversion</span>
        <h3>24.5%</h3>
        <span class="sub text-gradient font-bold">Target: 25%</span>
      </div>
    </div>

    <!-- Main CRM Agent Workspace -->
    <div class="crm-workspace-grid">
      <!-- Left: Leads follow-up queue -->
      <div class="glass-panel leads-panel">
        <h3 class="card-title mb-4">Leads Follow-Up Queue</h3>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Lead Guest</th>
                <th>Channel Source</th>
                <th>Interested In</th>
                <th>Age</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="l in leads" :key="l.phone">
                <td>
                  <div class="guest-info">
                    <span class="avatar">{{ l.name[0] }}</span>
                    <div>
                      <div class="name font-semibold">{{ l.name }}</div>
                      <div class="contact text-xs text-muted">{{ l.phone }} | {{ l.email }}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span class="badge" :class="getSourceClass(l.source)">{{ l.source }}</span>
                </td>
                <td class="text-sm font-semibold">{{ l.package }}</td>
                <td class="text-xs text-muted">{{ l.time }}</td>
                <td>
                  <span class="badge" :class="getStatusClass(l.status)">{{ l.status }}</span>
                </td>
                <td>
                  <div class="action-buttons">
                    <button class="btn btn-secondary btn-sm" @click="logInteraction(l.name, 'Call')">
                      <PhoneIcon size="12" />
                    </button>
                    <button class="btn btn-secondary btn-sm" @click="logInteraction(l.name, 'WhatsApp')">
                      <MessageSquareIcon size="12" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Right: Sales Funnel Pipeline Chart -->
      <div class="glass-panel pipeline-panel">
        <h3 class="card-title mb-4">Sales Pipeline Funnel</h3>
        <p class="text-muted text-xs mb-4">Conversion volume across pipeline stages (AED)</p>
        
        <div class="funnel-container">
          <svg viewBox="0 0 300 200" class="svg-funnel">
            <!-- Funnel Stages -->
            <!-- 1. Lead Intake -->
            <polygon points="20,10 280,10 240,45 60,45" fill="var(--accent-primary)" opacity="0.9" />
            <text x="150" y="28" class="funnel-text" text-anchor="middle">1. Leads: AED 120k</text>
            
            <!-- 2. Contacted/Qualified -->
            <polygon points="60,48 240,48 200,85 100,85" fill="var(--accent-secondary)" opacity="0.85" />
            <text x="150" y="68" class="funnel-text" text-anchor="middle">2. Qualified: AED 85k</text>

            <!-- 3. Proposal/Quotation -->
            <polygon points="100,88 200,88 170,130 130,130" fill="var(--accent-primary)" opacity="0.6" />
            <text x="150" y="110" class="funnel-text font-dark" text-anchor="middle">3. Proposal: AED 54k</text>

            <!-- 4. Negotiating/Deals Closed -->
            <polygon points="130,133 170,133 155,180 145,180" fill="var(--status-success)" opacity="0.9" />
            <text x="150" y="158" class="funnel-text" text-anchor="middle">4. Closed: AED 32k</text>
          </svg>
        </div>

        <div class="pipeline-legend mt-4 text-xs text-muted">
          <div class="legend-row"><span>Zoo Experience bookings (admissions):</span><strong>68%</strong></div>
          <div class="legend-row"><span>Resort Lodging bookings:</span><strong>24%</strong></div>
          <div class="legend-row"><span>Corporate/Vip Group deals:</span><strong>8%</strong></div>
        </div>
      </div>
    </div>

    <!-- Register Lead Modal -->
    <div v-if="showAddLead" class="modal-overlay" @click.self="showAddLead = false">
      <div class="glass-panel modal-content animate-slide-up">
        <div class="modal-header">
          <h2 class="text-gradient">Register Guest Inquiry Lead</h2>
          <button class="close-btn" @click="showAddLead = false">&times;</button>
        </div>
        <form @submit.prevent="submitLead">
          <div class="modal-body">
            <div class="form-group">
              <label>Guest Full Name</label>
              <input type="text" v-model="form.name" required class="form-control" placeholder="e.g. Abdallah Al-Hassan" />
            </div>
            <div class="form-row">
              <div class="form-group half">
                <label>Mobile Number</label>
                <input type="tel" v-model="form.phone" required class="form-control" placeholder="e.g. +971 50 000 0000" />
              </div>
              <div class="form-group half">
                <label>Email Address</label>
                <input type="email" v-model="form.email" required class="form-control" placeholder="e.g. guest@email.com" />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group half">
                <label>Inquiry Channel Source</label>
                <select v-model="form.source" class="form-control">
                  <option value="WhatsApp Chat">WhatsApp Chat</option>
                  <option value="Website Enquiry">Website Enquiry</option>
                  <option value="Telephone Lead">Telephone Lead</option>
                  <option value="Meta Ad Messenger">Meta Ad Messenger</option>
                </select>
              </div>
              <div class="form-group half">
                <label>Inquiry Package Interest</label>
                <select v-model="form.package" class="form-control">
                  <option value="VIP Zoo Explorer">VIP Zoo Explorer</option>
                  <option value="Zoo Entry + Giraffe Feed">Zoo Entry + Giraffe Feed</option>
                  <option value="Zoo Entry + Elephant Feed">Zoo Entry + Elephant Feed</option>
                  <option value="Family Chalet Room">Family Chalet Room</option>
                </select>
              </div>
            </div>
            
            <div v-if="error" class="error-banner">
              {{ error }}
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="showAddLead = false">Cancel</button>
            <button type="submit" class="btn btn-primary" :disabled="submitting">
              {{ submitting ? 'Syncing with ERPNext CRM...' : 'Register Lead' }}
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
import { 
  Plus as PlusIcon, 
  Phone as PhoneIcon, 
  MessageSquare as MessageSquareIcon 
} from 'lucide-vue-next';

export default {
  name: 'CrmHappiness',
  components: {
    PlusIcon,
    PhoneIcon,
    MessageSquareIcon
  },
  setup() {
    const leads = ref([]);
    const showAddLead = ref(false);
    const submitting = ref(false);
    const error = ref('');

    const form = ref({
      name: '',
      phone: '',
      email: '',
      source: 'WhatsApp Chat',
      package: 'VIP Zoo Explorer'
    });

    const loadLeads = async () => {
      try {
        leads.value = await erpnextService.getCrmLeads();
      } catch (err) {
        console.error("Failed to load CRM leads:", err);
      }
    };

    const getSourceClass = (source) => {
      switch (source) {
        case 'WhatsApp Chat': return 'badge-success';
        case 'Website Enquiry': return 'badge-info';
        case 'Telephone Lead': return 'badge-secondary';
        default: return 'badge-warning';
      }
    };

    const getStatusClass = (status) => {
      if (status.includes('Hot')) return 'badge-error';
      if (status.includes('Qualified')) return 'badge-success';
      if (status.includes('Unreachable')) return 'badge-secondary';
      return 'badge-info';
    };

    const logInteraction = (guestName, type) => {
      alert(`Initiated ${type} to ${guestName}. Activity call logged automatically via CallGear integration endpoints.`);
    };

    const submitLead = async () => {
      submitting.value = true;
      error.value = '';
      try {
        const result = await erpnextService.addLead(form.value);
        leads.value.unshift(result);
        
        // Reset form and close
        form.value = {
          name: '',
          phone: '',
          email: '',
          source: 'WhatsApp Chat',
          package: 'VIP Zoo Explorer'
        };
        showAddLead.value = false;
      } catch (err) {
        error.value = err.message || "Failed to submit lead to ERPNext CRM.";
      } finally {
        submitting.value = false;
      }
    };

    onMounted(() => {
      loadLeads();
    });

    return {
      leads,
      showAddLead,
      submitting,
      error,
      form,
      getSourceClass,
      getStatusClass,
      logInteraction,
      submitLead
    };
  }
};
</script>

<style scoped>
.crm-view {
  padding: 1.5rem;
}

.view-header {
  margin-bottom: 2rem;
}

.crm-metrics-grid {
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

.mb-6 { margin-bottom: 1.5rem; }
.mb-4 { margin-bottom: 1rem; }
.mt-2 { margin-top: 0.5rem; }
.mt-3 { margin-top: 0.75rem; }
.mt-4 { margin-top: 1rem; }
.pt-3 { padding-top: 0.75rem; }
.border-top { border-top: 1px solid var(--border-color); }

/* Workspace layouts */
.crm-workspace-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
}

@media (min-width: 1200px) {
  .crm-workspace-grid {
    grid-template-columns: 1.2fr 0.8fr;
  }
}

.leads-panel, .pipeline-panel {
  padding: 2rem;
}

/* Guest list row formatting */
.guest-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.guest-info .avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--accent-primary-light);
  color: var(--accent-primary);
  font-weight: 700;
}

.guest-info .name {
  font-size: 0.9rem;
}

.guest-info .contact {
  font-size: 0.75rem;
}

.action-buttons {
  display: flex;
  gap: 0.4rem;
}

/* Funnel styles */
.funnel-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1rem 0;
}

.svg-funnel {
  width: 100%;
  max-width: 280px;
  height: auto;
}

.funnel-text {
  font-size: 10px;
  font-weight: 700;
  fill: white;
  font-family: var(--font-sans);
}

.funnel-text.font-dark {
  fill: var(--text-primary);
}

.pipeline-legend {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.legend-row {
  display: flex;
  justify-content: space-between;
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

<template>
  <div class="manager-hub-view">
    <!-- Header -->
    <div class="view-header">
      <div>
        <h1 class="text-gradient">Manager Hub</h1>
        <p class="text-muted">Consolidated team oversight, operations analytics, and workflow approvals</p>
      </div>
    </div>

    <!-- Team Overview counts -->
    <div class="team-overview-row mb-6">
      <div class="glass-card overview-tile">
        <span class="label text-muted">Team Members</span>
        <h3>28</h3>
        <span class="sub text-green">Present: 23</span>
      </div>
      <div class="glass-card overview-tile">
        <span class="label text-muted">Active Leaves</span>
        <h3>2</h3>
        <span class="sub text-blue">Annual: 1 | Sick: 1</span>
      </div>
      <div class="glass-card overview-tile">
        <span class="label text-muted">Exceptions</span>
        <h3 class="text-danger">3</h3>
        <span class="sub text-danger">Late arrivals today</span>
      </div>
      <div class="glass-card overview-tile">
        <span class="label text-muted">Roster Gaps</span>
        <h3 class="text-warning">2</h3>
        <span class="sub text-warning">Zoo keeper shifts vacant</span>
      </div>
    </div>

    <!-- Attention exceptions list -->
    <div class="glass-panel attention-card mb-6">
      <h3 class="card-title text-gradient mb-3">Attention List & Exceptions</h3>
      <div class="attention-items">
        <div class="attention-item danger">
          <span class="bullet"></span>
          <span class="text"><strong>3 employees arrived late:</strong> Salim (Keeper), Aisha (Admissions), Bob (Resort).</span>
        </div>
        <div class="attention-item warning">
          <span class="bullet"></span>
          <span class="text"><strong>Staff Document Alert:</strong> IT Security certification for Harsh Kalia expires in 14 days.</span>
        </div>
        <div class="attention-item info">
          <span class="bullet"></span>
          <span class="text"><strong>Roster Gaps:</strong> 2 vacancies in Saturday shift Zoo Enclosures.</span>
        </div>
      </div>
    </div>

    <!-- Main Approvals Section -->
    <div class="glass-panel approvals-section">
      <div class="section-header mb-4">
        <h3 class="card-title">Unified Approvals Inbox</h3>
        <!-- Filters -->
        <div class="filter-group">
          <button 
            v-for="f in ['All', 'HR', 'Procurement', 'Finance']" 
            :key="f"
            class="filter-btn"
            :class="{ active: filterType === f }"
            @click="filterType = f"
          >
            {{ f }}
          </button>
        </div>
      </div>

      <div class="approvals-grid">
        <div v-for="app in filteredApprovals" :key="app.id" class="approval-card glass-panel animate-slide-up">
          <div class="card-top">
            <span class="badge" :class="getTypeBadgeClass(app.type)">{{ app.type }}</span>
            <span class="age text-muted text-xs font-semibold">{{ app.age }}</span>
          </div>
          
          <div class="card-body">
            <h4 class="ref-no font-mono text-gradient font-bold">{{ app.ref_no }}</h4>
            <div class="requester text-sm font-semibold mt-1">Requested by: {{ app.requester }} ({{ app.department }})</div>
            <p class="details text-xs text-muted mt-2">{{ app.details }}</p>
            <div class="value-row mt-3">
              <span class="value font-bold text-lg">{{ app.value }}</span>
              <span class="badge badge-sm" :class="app.priority === 'High' ? 'badge-danger' : 'badge-secondary'">
                {{ app.priority }}
              </span>
            </div>
            
            <!-- Budget Impact block for finance transparency -->
            <div v-if="app.budgetImpact" class="budget-block text-xs mt-3" :class="{ 'warning': app.budgetImpact.includes('Over') }">
              <strong>Budget Status:</strong> {{ app.budgetImpact }}
            </div>
          </div>

          <div class="card-actions border-top mt-4 pt-3">
            <button class="btn btn-secondary btn-sm" @click="handleAction(app.id, 'Return')">Return</button>
            <button class="btn btn-danger btn-sm" @click="handleAction(app.id, 'Reject')">Reject</button>
            <button class="btn btn-primary btn-sm" @click="handleAction(app.id, 'Approve')">Approve</button>
          </div>
        </div>

        <div v-if="filteredApprovals.length === 0" class="empty-inbox text-center py-8">
          🎉 Inbox clean! All pending workflows synced with ERPNext.
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue';
import { erpnextService } from '../services/erpnext';

export default {
  name: 'ManagerHub',
  setup() {
    const approvals = ref([]);
    const filterType = ref('All');

    const loadApprovals = async () => {
      try {
        approvals.value = await erpnextService.getApprovals();
      } catch (err) {
        console.error("Failed to load approvals:", err);
      }
    };

    const filteredApprovals = computed(() => {
      return approvals.value.filter(a => {
        if (filterType.value === 'All') return true;
        if (filterType.value === 'HR') return a.type.includes('Leave');
        if (filterType.value === 'Procurement') return a.type.includes('Material');
        if (filterType.value === 'Finance') return a.type.includes('Purchase') || a.type.includes('Expense');
        return true;
      });
    });

    const getTypeBadgeClass = (type) => {
      if (type.includes('Leave')) return 'badge-info';
      if (type.includes('Material')) return 'badge-warning';
      if (type.includes('Purchase')) return 'badge-success';
      return 'badge-secondary';
    };

    const handleAction = async (id, action) => {
      const confirmed = confirm(`Are you sure you want to ${action.toLowerCase()} this request?`);
      if (!confirmed) return;

      try {
        await erpnextService.processApproval(id, action);
        // Remove locally
        approvals.value = approvals.value.filter(a => a.id !== id);
        alert(`Request ${action.toLowerCase()}d successfully and updated in ERPNext.`);
      } catch (err) {
        alert("Failed to submit action: " + err.message);
      }
    };

    onMounted(() => {
      loadApprovals();
    });

    return {
      approvals,
      filterType,
      filteredApprovals,
      getTypeBadgeClass,
      handleAction
    };
  }
};
</script>

<style scoped>
.manager-hub-view {
  padding: 1.5rem;
}

.view-header {
  margin-bottom: 2rem;
}

.team-overview-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1.25rem;
}

.overview-tile {
  padding: 1.25rem;
}

.overview-tile h3 {
  font-size: 2rem;
  font-weight: 800;
  margin: 0.25rem 0;
}

.overview-tile .sub {
  font-size: 0.75rem;
  font-weight: 600;
}

.mb-6 { margin-bottom: 1.5rem; }
.mb-3 { margin-bottom: 0.75rem; }
.mt-1 { margin-top: 0.25rem; }
.mt-2 { margin-top: 0.5rem; }
.mt-3 { margin-top: 0.75rem; }
.mt-4 { margin-top: 1rem; }
.pt-3 { padding-top: 0.75rem; }
.border-top { border-top: 1px solid var(--border-color); }

/* Attention banner lists */
.attention-card {
  padding: 1.5rem;
  border-left: 4px solid var(--accent-primary);
}

.attention-items {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.attention-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.85rem;
}

.attention-item .bullet {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.attention-item.danger .bullet { background-color: var(--status-danger); }
.attention-item.warning .bullet { background-color: var(--status-warning); }
.attention-item.info .bullet { background-color: var(--status-info); }

/* Approvals Grid Inbox */
.approvals-section {
  padding: 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.filter-group {
  display: flex;
  gap: 0.5rem;
}

.filter-btn {
  padding: 0.35rem 0.85rem;
  background-color: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  color: var(--text-secondary);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  font-family: var(--font-sans);
}

.filter-btn:hover {
  background-color: var(--border-color);
}

.filter-btn.active {
  background-color: var(--accent-primary-light);
  border-color: var(--accent-primary);
  color: var(--accent-primary);
}

.approvals-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
}

.approval-card {
  padding: 1.5rem;
  background-color: var(--bg-secondary);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.ref-no {
  font-size: 1.1rem;
}

.value-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.budget-block {
  padding: 0.5rem;
  border-radius: 6px;
  background-color: var(--bg-tertiary);
  border: 1px solid var(--border-color);
}

.budget-block.warning {
  background-color: var(--status-danger-bg);
  border-color: rgba(200, 55, 55, 0.15);
  color: var(--status-danger);
}

.card-actions {
  display: grid;
  grid-template-columns: 1fr 1fr 1.2fr;
  gap: 0.5rem;
}

.empty-inbox {
  grid-column: 1 / -1;
  font-size: 0.95rem;
  color: var(--text-muted);
}
</style>

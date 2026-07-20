<template>
  <div class="executive-view">
    <!-- Header -->
    <div class="view-header">
      <div>
        <h1 class="text-gradient">EPZR Executive Dashboard</h1>
        <p class="text-muted">Consolidated P&L, business-unit performances, and data-integrity reports</p>
      </div>
      <div class="header-actions">
        <span class="badge badge-secondary py-2 px-3">EPZR Group Level</span>
      </div>
    </div>

    <!-- Executive Narrative Panel (Automated AI insights) -->
    <div class="glass-panel narrative-card mb-6">
      <h3 class="card-title text-gradient mb-3">Executive Summary & Operational Insights</h3>
      <div class="narrative-list">
        <div v-for="(text, idx) in stats.narratives" :key="idx" class="narrative-item">
          <span class="icon">📈</span>
          <span class="text text-sm font-semibold">{{ text }}</span>
        </div>
      </div>
    </div>

    <!-- Executive KPIs row -->
    <div class="exec-kpi-grid mb-6">
      <div class="glass-card stat-mini">
        <span class="label text-muted">Group Revenue YTD</span>
        <h3>AED {{ (stats.kpis.revenueYtd / 1000000).toFixed(2) }}M</h3>
        <span class="sub text-danger">Target: AED {{ (stats.kpis.revenueBudgetYtd / 1000000).toFixed(2) }}M</span>
      </div>
      <div class="glass-card stat-mini">
        <span class="label text-muted">Group Expenses YTD</span>
        <h3>AED {{ (stats.kpis.totalExpenses / 1000000).toFixed(2) }}M</h3>
        <span class="sub text-muted">Committed POs: AED 1.8M</span>
      </div>
      <div class="glass-card stat-mini">
        <span class="label text-muted">Net Profit YTD</span>
        <h3>AED {{ (stats.kpis.netProfit / 1000000).toFixed(2) }}M</h3>
        <span class="sub text-green">Margin: {{ stats.kpis.grossMargin }}%</span>
      </div>
      <div class="glass-card stat-mini">
        <span class="label text-muted">Resort Occupancy</span>
        <h3>{{ stats.kpis.occupancy }}%</h3>
        <span class="sub text-green">+4.2% vs last month</span>
      </div>
    </div>

    <!-- Business Units Comparison -->
    <div class="exec-double-grid">
      <!-- Left: Revenue vs Budget Comparison Chart -->
      <div class="glass-panel chart-panel">
        <h3 class="card-title mb-4">Business Units Revenue vs Budget YTD</h3>
        <div class="svg-chart-container">
          <svg viewBox="0 0 500 200" class="svg-chart">
            <!-- Grid Lines -->
            <line x1="120" y1="20" x2="480" y2="20" stroke="var(--border-color)" stroke-dasharray="3,3" />
            <line x1="120" y1="80" x2="480" y2="80" stroke="var(--border-color)" stroke-dasharray="3,3" />
            <line x1="120" y1="140" x2="480" y2="140" stroke="var(--border-color)" stroke-dasharray="3,3" />
            <line x1="120" y1="180" x2="480" y2="180" stroke="var(--border-color)" />

            <!-- Unit labels on Y-axis -->
            <text x="110" y="45" class="chart-label font-bold" text-anchor="end">Zoo</text>
            <text x="110" y="105" class="chart-label font-bold" text-anchor="end">Resort</text>
            <text x="110" y="165" class="chart-label font-bold" text-anchor="end">ZVC Clinic</text>

            <!-- Bars for Zoo (Revenue vs Budget) -->
            <rect x="120" y="30" width="220" height="12" rx="3" fill="var(--accent-primary)" />
            <rect x="120" y="45" width="240" height="10" rx="3" fill="var(--border-color)" opacity="0.8" />
            
            <!-- Bars for Resort -->
            <rect x="120" y="90" width="160" height="12" rx="3" fill="var(--accent-primary)" />
            <rect x="120" y="105" width="150" height="10" rx="3" fill="var(--border-color)" opacity="0.8" />

            <!-- Bars for ZVC -->
            <rect x="120" y="150" width="80" height="12" rx="3" fill="var(--accent-primary)" />
            <rect x="120" y="165" width="90" height="10" rx="3" fill="var(--border-color)" opacity="0.8" />

            <!-- X-axis scale labels -->
            <text x="120" y="195" class="chart-text" text-anchor="middle">0</text>
            <text x="210" y="195" class="chart-text" text-anchor="middle">5M</text>
            <text x="300" y="195" class="chart-text" text-anchor="middle">10M</text>
            <text x="390" y="195" class="chart-text" text-anchor="middle">15M</text>
            <text x="480" y="195" class="chart-text" text-anchor="middle">20M</text>
          </svg>
        </div>
        <div class="chart-legend mt-3 text-xs text-muted flex justify-center gap-4">
          <span class="item"><span class="dot magenta"></span>YTD Actual</span>
          <span class="item"><span class="dot grey"></span>YTD Budget</span>
        </div>
      </div>

      <!-- Right: Detailed Business Units Table -->
      <div class="glass-panel table-panel">
        <h3 class="card-title mb-4">Business Units P&L Summary</h3>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Company / Unit</th>
                <th>YTD Revenue</th>
                <th>YTD Budget</th>
                <th>Visitors</th>
                <th>Variance %</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="bu in stats.businessUnits" :key="bu.unit">
                <td class="font-semibold">{{ bu.unit }}</td>
                <td class="font-semibold">AED {{ (bu.revenue / 1000000).toFixed(2) }}M</td>
                <td class="text-muted">AED {{ (bu.budget / 1000000).toFixed(2) }}M</td>
                <td>{{ bu.visitors.toLocaleString() }}</td>
                <td>
                  <span class="badge badge-sm" :class="getVarianceClass(bu.revenue, bu.budget)">
                    {{ getVariancePercent(bu.revenue, bu.budget) }}%
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Data Quality Exceptions (Auditing ERP transactions) -->
    <div class="glass-panel data-quality-panel mt-6">
      <h3 class="card-title text-danger mb-4">Data Quality & Integration Alerts</h3>
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>ERP Module</th>
              <th>Data Exception Log Description</th>
              <th>Severity</th>
              <th>Impact Risk</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="dq in stats.dataQuality" :key="dq.module">
              <td>
                <span class="badge badge-secondary font-mono">{{ dq.module }}</span>
              </td>
              <td class="font-semibold text-sm">{{ dq.description }}</td>
              <td>
                <span class="badge badge-sm" :class="dq.severity === 'Critical' ? 'badge-error' : 'badge-warning'">
                  {{ dq.severity }}
                </span>
              </td>
              <td class="text-xs text-muted">
                {{ dq.severity === 'Critical' ? 'Potential financial reporting audit block' : 'Minor variance anomaly' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { erpnextService } from '../services/erpnext';

export default {
  name: 'ExecutiveDashboard',
  setup() {
    const stats = ref({
      kpis: {
        revenueYtd: 0,
        revenueBudgetYtd: 0,
        netProfit: 0,
        grossMargin: 0,
        occupancy: 0,
        totalExpenses: 0
      },
      businessUnits: [],
      dataQuality: [],
      narratives: []
    });

    const loadStats = async () => {
      try {
        stats.value = await erpnextService.getExecutiveStats();
      } catch (err) {
        console.error("Failed to load Executive metrics:", err);
      }
    };

    const getVariancePercent = (actual, budget) => {
      const diff = actual - budget;
      return ((diff / budget) * 100).toFixed(1);
    };

    const getVarianceClass = (actual, budget) => {
      return actual >= budget ? 'badge-success' : 'badge-error';
    };

    onMounted(() => {
      loadStats();
    });

    return {
      stats,
      getVariancePercent,
      getVarianceClass
    };
  }
};
</script>

<style scoped>
.executive-view {
  padding: 1.5rem;
}

.view-header {
  margin-bottom: 2rem;
}

/* Narrative box styling */
.narrative-card {
  padding: 1.5rem;
  background-color: var(--accent-primary-light);
  border-color: rgba(212, 20, 100, 0.15);
}

.narrative-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.narrative-item {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
}

.narrative-item .icon {
  font-size: 1.15rem;
}

.narrative-item .text {
  color: var(--text-primary);
}

/* KPI rows */
.exec-kpi-grid {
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
.mb-3 { margin-bottom: 0.75rem; }
.mt-3 { margin-top: 0.75rem; }
.mt-4 { margin-top: 1rem; }
.mt-6 { margin-top: 1.5rem; }
.flex { display: flex; }
.justify-center { justify-content: center; }
.gap-4 { gap: 1rem; }

/* Structural double splits */
.exec-double-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
}

@media (min-width: 1200px) {
  .exec-double-grid {
    grid-template-columns: 1fr 1fr;
  }
}

.chart-panel, .table-panel, .data-quality-panel {
  padding: 2rem;
}

/* SVGs horizontal bars */
.svg-chart-container {
  width: 100%;
  padding: 0.5rem 0;
}

.svg-chart {
  width: 100%;
  height: auto;
  overflow: visible;
}

.chart-label {
  font-size: 10px;
  fill: var(--text-primary);
  font-family: var(--font-sans);
}

.chart-text {
  font-size: 8px;
  fill: var(--text-muted);
  font-family: var(--font-sans);
}

.chart-legend .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
  margin-right: 0.25rem;
}

.chart-legend .dot.magenta { background-color: var(--accent-primary); }
.chart-legend .dot.grey { background-color: var(--border-color); }
</style>

<template>
  <div class="overview-view">
    <!-- Header -->
    <div class="view-header">
      <div>
        <h1 class="text-gradient">Zoo & Resort Overview</h1>
        <p class="text-muted">Real-time status of Emirates Park Zoo & Resort Group</p>
      </div>
      <div class="header-actions">
        <span class="connection-pill" :class="{ 'live': isLive }">
          <span class="dot"></span>
          {{ isLive ? 'ERPNext Connected' : 'Mock Environment' }}
        </span>
      </div>
    </div>

    <!-- Stats Grid -->
    <div class="dashboard-grid">
      <!-- Visitors -->
      <div class="glass-card stat-card">
        <div class="stat-icon-wrapper visitors-bg">
          <UsersIcon class="stat-icon text-green" />
        </div>
        <div class="stat-content">
          <span class="stat-label">Visitors Today</span>
          <h2 class="stat-val">{{ stats.visitorsToday }}</h2>
          <span class="stat-trend trend-up">
            <TrendingUpIcon size="14" /> +14% vs yesterday
          </span>
        </div>
      </div>

      <!-- Resort Bookings -->
      <div class="glass-card stat-card">
        <div class="stat-icon-wrapper bookings-bg">
          <HomeIcon class="stat-icon text-blue" />
        </div>
        <div class="stat-content">
          <span class="stat-label">Active Bookings</span>
          <h2 class="stat-val">{{ stats.activeResortBookings }}</h2>
          <span class="stat-trend trend-up">
            <TrendingUpIcon size="14" /> +8% occupancy
          </span>
        </div>
      </div>

      <!-- Ticket Sales -->
      <div class="glass-card stat-card">
        <div class="stat-icon-wrapper sales-bg">
          <DollarSignIcon class="stat-icon text-gold" />
        </div>
        <div class="stat-content">
          <span class="stat-label">Ticket Sales</span>
          <h2 class="stat-val">AED {{ stats.ticketSalesToday }}</h2>
          <span class="stat-trend trend-up">
            <TrendingUpIcon size="14" /> +18.4% today
          </span>
        </div>
      </div>

      <!-- Health Alerts -->
      <div class="glass-card stat-card" :class="{ 'warning-border': stats.healthAlerts > 0 }">
        <div class="stat-icon-wrapper alerts-bg" :class="{ 'pulse-active': stats.healthAlerts > 0 }">
          <HeartPulseIcon class="stat-icon text-red" />
        </div>
        <div class="stat-content">
          <span class="stat-label">Health & Care Alerts</span>
          <h2 class="stat-val" :class="{ 'text-red': stats.healthAlerts > 0 }">{{ stats.healthAlerts }}</h2>
          <span class="stat-trend" :class="stats.healthAlerts > 0 ? 'trend-down' : 'trend-neutral'">
            {{ stats.healthAlerts > 0 ? 'Veterinary attention needed' : 'All systems normal' }}
          </span>
        </div>
      </div>
    </div>

    <!-- Charts Section -->
    <div class="charts-layout">
      <!-- Line Chart for Visitor Flow -->
      <div class="glass-panel chart-card">
        <div class="chart-header">
          <div>
            <h3>Weekly Visitors Flow</h3>
            <p class="text-muted">General entry admissions over past 7 days</p>
          </div>
          <div class="chart-legend">
            <span class="legend-item"><span class="legend-dot green"></span>Visitors</span>
          </div>
        </div>
        
        <div class="svg-chart-container">
          <!-- Premium Animated SVG Chart -->
          <svg viewBox="0 0 500 200" class="svg-chart">
            <!-- Grid Lines -->
            <line x1="40" y1="20" x2="480" y2="20" stroke="var(--border-color)" stroke-dasharray="3,3" />
            <line x1="40" y1="70" x2="480" y2="70" stroke="var(--border-color)" stroke-dasharray="3,3" />
            <line x1="40" y1="120" x2="480" y2="120" stroke="var(--border-color)" stroke-dasharray="3,3" />
            <line x1="40" y1="170" x2="480" y2="170" stroke="var(--border-color)" />

            <!-- Y Axis Labels -->
            <text x="30" y="25" class="chart-text" text-anchor="end">1.5k</text>
            <text x="30" y="75" class="chart-text" text-anchor="end">1.0k</text>
            <text x="30" y="125" class="chart-text" text-anchor="end">500</text>
            <text x="30" y="175" class="chart-text" text-anchor="end">0</text>

            <!-- Line Path -->
            <path
              d="M 60 150 C 100 120, 120 70, 160 85 C 200 100, 220 50, 260 40 C 300 30, 320 130, 360 110 C 400 90, 420 55, 460 30"
              fill="none"
              stroke="url(#greenGradient)"
              stroke-width="4"
              stroke-linecap="round"
              class="chart-line-anim"
            />

            <!-- Filled Area Under Line -->
            <path
              d="M 60 150 C 100 120, 120 70, 160 85 C 200 100, 220 50, 260 40 C 300 30, 320 130, 360 110 C 400 90, 420 55, 460 30 L 460 170 L 60 170 Z"
              fill="url(#greenAreaGradient)"
              opacity="0.15"
            />

            <!-- Data Dots -->
            <circle cx="60" cy="150" r="5" class="chart-dot" />
            <circle cx="160" cy="85" r="5" class="chart-dot" />
            <circle cx="260" cy="40" r="5" class="chart-dot" />
            <circle cx="360" cy="110" r="5" class="chart-dot" />
            <circle cx="460" cy="30" r="5" class="chart-dot" />

            <!-- X Axis Labels -->
            <text x="60" y="190" class="chart-text" text-anchor="middle">Mon</text>
            <text x="127" y="190" class="chart-text" text-anchor="middle">Tue</text>
            <text x="194" y="190" class="chart-text" text-anchor="middle">Wed</text>
            <text x="261" y="190" class="chart-text" text-anchor="middle">Thu</text>
            <text x="328" y="190" class="chart-text" text-anchor="middle">Fri</text>
            <text x="395" y="190" class="chart-text" text-anchor="middle">Sat</text>
            <text x="460" y="190" class="chart-text" text-anchor="middle">Sun</text>

            <!-- Gradients Definitions -->
            <defs>
              <linearGradient id="greenGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="var(--accent-green)" />
                <stop offset="100%" stop-color="var(--accent-gold)" />
              </linearGradient>
              <linearGradient id="greenAreaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="var(--accent-green)" />
                <stop offset="100%" stop-color="var(--accent-green)" stop-opacity="0" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>

      <!-- Bar Chart for Revenue -->
      <div class="glass-panel chart-card">
        <div class="chart-header">
          <div>
            <h3>Revenue Breakdown</h3>
            <p class="text-muted">Tickets vs Resort Bookings in AED</p>
          </div>
          <div class="chart-legend">
            <span class="legend-item"><span class="legend-dot green"></span>Tickets</span>
            <span class="legend-item"><span class="legend-dot gold"></span>Resort</span>
          </div>
        </div>

        <div class="svg-chart-container">
          <svg viewBox="0 0 500 200" class="svg-chart">
            <!-- Grid Lines -->
            <line x1="40" y1="20" x2="480" y2="20" stroke="var(--border-color)" stroke-dasharray="3,3" />
            <line x1="40" y1="70" x2="480" y2="70" stroke="var(--border-color)" stroke-dasharray="3,3" />
            <line x1="40" y1="120" x2="480" y2="120" stroke="var(--border-color)" stroke-dasharray="3,3" />
            <line x1="40" y1="170" x2="480" y2="170" stroke="var(--border-color)" />

            <!-- Y Axis Labels -->
            <text x="30" y="25" class="chart-text" text-anchor="end">20k</text>
            <text x="30" y="75" class="chart-text" text-anchor="end">10k</text>
            <text x="30" y="125" class="chart-text" text-anchor="end">5k</text>
            <text x="30" y="175" class="chart-text" text-anchor="end">0</text>

            <!-- Bars (Grouping Ticket and Resort) -->
            <!-- Mon -->
            <rect x="70" y="110" width="12" height="60" rx="3" class="bar-ticket" />
            <rect x="85" y="80" width="12" height="90" rx="3" class="bar-resort" />

            <!-- Wed -->
            <rect x="170" y="90" width="12" height="80" rx="3" class="bar-ticket" />
            <rect x="185" y="60" width="12" height="110" rx="3" class="bar-resort" />

            <!-- Fri -->
            <rect x="270" y="70" width="12" height="100" rx="3" class="bar-ticket" />
            <rect x="285" y="40" width="12" height="130" rx="3" class="bar-resort" />

            <!-- Sun -->
            <rect x="370" y="40" width="12" height="130" rx="3" class="bar-ticket" />
            <rect x="385" y="30" width="12" height="140" rx="3" class="bar-resort" />

            <!-- X Axis Labels -->
            <text x="83" y="190" class="chart-text" text-anchor="middle">Mon</text>
            <text x="183" y="190" class="chart-text" text-anchor="middle">Wed</text>
            <text x="283" y="190" class="chart-text" text-anchor="middle">Fri</text>
            <text x="383" y="190" class="chart-text" text-anchor="middle">Sun</text>
          </svg>
        </div>
      </div>
    </div>

    <!-- Details Columns -->
    <div class="details-layout">
      <!-- Recent Bookings Table -->
      <div class="glass-panel details-panel">
        <div class="panel-header">
          <h3>Recent Resort Guest Activity</h3>
          <button class="btn btn-secondary btn-sm" @click="$emit('navigate', 'resort')">View All</button>
        </div>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Guest</th>
                <th>Room No</th>
                <th>Check In/Out</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="b in bookings.slice(0, 4)" :key="b.name">
                <td>
                  <div class="guest-cell">
                    <span class="guest-avatar">{{ b.guest_name[0] }}</span>
                    <div>
                      <div class="guest-name">{{ b.guest_name }}</div>
                      <div class="guest-id text-muted">{{ b.name }}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div class="room-pill">{{ b.room_no }}</div>
                </td>
                <td class="text-sm">
                  <div>In: {{ b.check_in }}</div>
                  <div class="text-muted">Out: {{ b.check_out }}</div>
                </td>
                <td>
                  <span class="badge" :class="getBookingStatusClass(b.status)">{{ b.status }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Feed / Alerts Panel -->
      <div class="glass-panel details-panel">
        <div class="panel-header">
          <h3>Animal Care & Log Feed</h3>
          <button class="btn btn-secondary btn-sm" @click="$emit('navigate', 'animals')">Care Desk</button>
        </div>
        <div class="feed-container">
          <div v-for="a in animals" :key="a.id" class="feed-item">
            <div class="feed-marker" :class="a.health_status.toLowerCase().replace(' ', '-')"></div>
            <div class="feed-content">
              <div class="feed-title">
                <strong>{{ a.name }}</strong> ({{ a.species }}) - {{ a.enclosure }}
              </div>
              <div class="feed-desc text-muted">
                {{ a.logs[0] || 'No recent care logs registered.' }}
              </div>
              <div class="feed-time">
                Last fed: {{ a.last_fed }}
              </div>
            </div>
            <span class="badge badge-sm" :class="a.health_status === 'Healthy' ? 'badge-success' : 'badge-warning'">
              {{ a.health_status }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue';
import { erpnextService } from '../services/erpnext';
import { 
  Users as UsersIcon, 
  Home as HomeIcon, 
  DollarSign as DollarSignIcon, 
  HeartPulse as HeartPulseIcon,
  TrendingUp as TrendingUpIcon
} from 'lucide-vue-next';

export default {
  name: 'Overview',
  components: {
    UsersIcon,
    HomeIcon,
    DollarSignIcon,
    HeartPulseIcon,
    TrendingUpIcon
  },
  setup() {
    const stats = ref({
      visitorsToday: 0,
      activeResortBookings: 0,
      ticketSalesToday: 0,
      healthAlerts: 0
    });
    
    const bookings = ref([]);
    const animals = ref([]);
    const isLive = computed(() => erpnextService.isLive());

    const loadData = async () => {
      try {
        stats.value = await erpnextService.getOverviewStats();
        bookings.value = await erpnextService.getBookings();
        animals.value = await erpnextService.getAnimals();
      } catch (err) {
        console.error("Failed to load overview data:", err);
      }
    };

    const getBookingStatusClass = (status) => {
      switch (status) {
        case 'Occupied': return 'badge-success';
        case 'Confirmed': return 'badge-info';
        case 'Checked Out': return 'badge-secondary';
        default: return 'badge-warning';
      }
    };

    onMounted(() => {
      loadData();
    });

    return {
      stats,
      bookings,
      animals,
      isLive,
      getBookingStatusClass
    };
  }
};
</script>

<style scoped>
.overview-view {
  padding: 2rem;
}

.view-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.connection-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.8rem;
  background-color: var(--status-warning-bg);
  color: var(--status-warning);
  font-size: 0.8rem;
  font-weight: 600;
  border-radius: 99px;
  border: 1px solid rgba(236, 201, 75, 0.2);
}

.connection-pill.live {
  background-color: var(--status-success-bg);
  color: var(--status-success);
  border-color: rgba(72, 187, 120, 0.2);
}

.connection-pill .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: currentColor;
  animation: pulse-glow 1.5s infinite;
}

/* Stat Cards Custom */
.stat-card {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 1.5rem;
  transition: transform 0.3s, box-shadow 0.3s;
}

.stat-icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 50px;
  height: 50px;
  border-radius: 12px;
}

.stat-icon {
  width: 24px;
  height: 24px;
}

.visitors-bg { background-color: rgba(49, 151, 149, 0.12); }
.bookings-bg { background-color: rgba(49, 130, 206, 0.12); }
.sales-bg { background-color: rgba(236, 201, 75, 0.12); }
.alerts-bg { background-color: rgba(229, 62, 62, 0.12); }

.text-green { color: var(--accent-green); }
.text-blue { color: var(--status-info); }
.text-gold { color: var(--accent-gold); }
.text-red { color: var(--status-error); }

.warning-border {
  border-color: rgba(229, 62, 62, 0.3);
}

.stat-content {
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: 0.85rem;
  color: var(--text-secondary);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.stat-val {
  font-size: 1.75rem;
  font-weight: 700;
  margin: 0.25rem 0;
  color: var(--text-primary);
}

.stat-trend {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  font-weight: 600;
}

.trend-up { color: var(--status-success); }
.trend-down { color: var(--status-error); }
.trend-neutral { color: var(--text-muted); }

/* Charts Layout */
.charts-layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

@media (min-width: 1024px) {
  .charts-layout {
    grid-template-columns: 1fr 1fr;
  }
}

.chart-card {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.chart-legend {
  display: flex;
  gap: 1rem;
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.legend-dot.green { background-color: var(--accent-green); }
.legend-dot.gold { background-color: var(--accent-gold); }

.svg-chart-container {
  position: relative;
  width: 100%;
  margin-top: auto;
}

.svg-chart {
  width: 100%;
  height: auto;
  overflow: visible;
}

.chart-text {
  font-size: 8px;
  fill: var(--text-muted);
  font-family: var(--font-sans);
}

/* Line chart anim */
.chart-line-anim {
  stroke-dasharray: 1000;
  stroke-dashoffset: 1000;
  animation: draw-line 3s ease forwards;
}

@keyframes draw-line {
  to { stroke-dashoffset: 0; }
}

.chart-dot {
  fill: var(--bg-secondary);
  stroke: var(--accent-green);
  stroke-width: 2;
  cursor: pointer;
  transition: r 0.2s, stroke-width 0.2s;
}

.chart-dot:hover {
  r: 7;
  stroke-width: 3;
  stroke: var(--accent-gold);
}

/* Bar Chart custom styles */
.bar-ticket {
  fill: var(--accent-green);
  opacity: 0.85;
  transition: transform 0.3s ease, opacity 0.2s;
  transform-origin: bottom;
  animation: grow-bar 1s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
}

.bar-resort {
  fill: var(--accent-gold);
  opacity: 0.85;
  transition: transform 0.3s ease, opacity 0.2s;
  transform-origin: bottom;
  animation: grow-bar 1.2s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
}

.bar-ticket:hover, .bar-resort:hover {
  opacity: 1;
  transform: scaleY(1.03);
}

@keyframes grow-bar {
  from { transform: scaleY(0); }
  to { transform: scaleY(1); }
}

/* Details Section */
.details-layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
}

@media (min-width: 1200px) {
  .details-layout {
    grid-template-columns: 1.2fr 0.8fr;
  }
}

.details-panel {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

/* Guest Table Cell */
.guest-cell {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.guest-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--accent-green-light), var(--border-glow));
  color: var(--accent-green);
  font-weight: 700;
  font-size: 0.85rem;
}

.guest-name {
  font-weight: 600;
  font-size: 0.9rem;
}

.guest-id {
  font-size: 0.75rem;
}

.room-pill {
  display: inline-block;
  padding: 0.2rem 0.5rem;
  background-color: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--text-secondary);
}

.text-sm { font-size: 0.8rem; }

/* Animal Care Feed */
.feed-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-height: 320px;
  overflow-y: auto;
  padding-right: 0.5rem;
}

.feed-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem;
  border-radius: 8px;
  background-color: var(--bg-tertiary);
  border-left: 3px solid transparent;
}

.feed-item:hover {
  background-color: var(--border-color);
}

.feed-marker.healthy { border-left-color: var(--status-success); }
.feed-marker.under-treatment { border-left-color: var(--status-error); }

.feed-content {
  flex: 1;
}

.feed-title {
  font-size: 0.85rem;
  color: var(--text-primary);
}

.feed-desc {
  font-size: 0.8rem;
  margin: 0.2rem 0;
}

.feed-time {
  font-size: 0.7rem;
  color: var(--text-muted);
}
</style>

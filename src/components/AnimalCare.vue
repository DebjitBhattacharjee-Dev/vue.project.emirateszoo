<template>
  <div class="animal-care-view">
    <!-- Header -->
    <div class="view-header">
      <div>
        <h1 class="text-gradient">Animal Care Desk</h1>
        <p class="text-muted">Monitor species welfare, enclosure safety logs, and veterinarian updates</p>
      </div>
      <div class="header-stats text-sm font-semibold">
        Active Health Alerts: 
        <span class="badge" :class="alertCount > 0 ? 'badge-error' : 'badge-success'">
          {{ alertCount }} {{ alertCount === 1 ? 'Animal Needs Care' : 'Animals Need Care' }}
        </span>
      </div>
    </div>

    <!-- Layout: Left (List of Animals) + Right (Selected Animal Detail & Log Writer) -->
    <div class="desk-container">
      <!-- Left: Animal Roster -->
      <div class="roster-section glass-panel">
        <div class="panel-header">
          <div class="search-box">
            <SearchIcon size="16" class="search-icon" />
            <input type="text" v-model="searchQuery" placeholder="Search animal name, species, enclosure..." class="search-input" />
          </div>
          <select v-model="filterHealth" class="filter-select">
            <option value="All">All Health Statuses</option>
            <option value="Healthy">Healthy</option>
            <option value="Under Treatment">Under Treatment</option>
          </select>
        </div>

        <div class="animals-list">
          <div 
            v-for="a in filteredAnimals" 
            :key="a.id" 
            class="animal-row-card"
            :class="{ active: selectedAnimal && selectedAnimal.id === a.id }"
            @click="selectAnimal(a)"
          >
            <div class="animal-avatar">
              <span class="emoji">{{ getAnimalEmoji(a.species) }}</span>
            </div>
            <div class="row-meta">
              <div class="name-row">
                <span class="name font-semibold">{{ a.name }}</span>
                <span class="species text-muted text-xs font-mono">({{ a.species }})</span>
              </div>
              <div class="enclosure text-xs text-muted">{{ a.enclosure }}</div>
            </div>
            <span class="badge badge-sm ml-auto" :class="getHealthClass(a.health_status)">
              {{ a.health_status }}
            </span>
          </div>
          <div v-if="filteredAnimals.length === 0" class="empty-list text-center text-muted">
            No animals matched your filters.
          </div>
        </div>
      </div>

      <!-- Right: Detailed Care Logger -->
      <div class="detail-section">
        <div v-if="!selectedAnimal" class="glass-panel no-selection">
          <HeartPulseIcon size="48" class="pulse-icon text-muted" />
          <p class="font-semibold text-lg">Select an animal from the roster</p>
          <p class="text-sm text-muted">to view medical logs, feeding schedules, or log checkups</p>
        </div>

        <div v-else class="glass-panel detail-card">
          <!-- Animal Profile Header -->
          <div class="profile-header">
            <div class="profile-main">
              <span class="profile-emoji">{{ getAnimalEmoji(selectedAnimal.species) }}</span>
              <div>
                <h2>{{ selectedAnimal.name }}</h2>
                <div class="font-mono text-xs text-muted">ID: {{ selectedAnimal.id }} | Enclosure: {{ selectedAnimal.enclosure }}</div>
              </div>
            </div>
            <!-- Quick Health Status Changer -->
            <div class="health-changer">
              <label class="text-xs font-semibold text-muted block mb-1">Update Health Status</label>
              <select 
                v-model="selectedAnimal.health_status" 
                class="form-control status-select" 
                @change="changeHealth(selectedAnimal.health_status)"
              >
                <option value="Healthy">Healthy</option>
                <option value="Under Treatment">Under Treatment</option>
              </select>
            </div>
          </div>

          <!-- Specifications Grid -->
          <div class="spec-grid">
            <div class="spec-item">
              <span class="label">Species</span>
              <span class="value font-semibold">{{ selectedAnimal.species }}</span>
            </div>
            <div class="spec-item">
              <span class="label">Feeding Schedule</span>
              <span class="value font-semibold">{{ selectedAnimal.feeding_schedule }}</span>
            </div>
            <div class="spec-item">
              <span class="label">Feed Specification</span>
              <span class="value font-semibold">{{ selectedAnimal.feed_type }}</span>
            </div>
            <div class="spec-item">
              <span class="label">Last Fed Timestamp</span>
              <span class="value font-semibold text-green">{{ selectedAnimal.last_fed }}</span>
            </div>
          </div>

          <!-- Log Activity Form -->
          <div class="log-writer-section">
            <h3 class="subsection-title">Log Keeper Activity / Medical Note</h3>
            <form @submit.prevent="submitLog">
              <textarea 
                v-model="newLogText" 
                rows="3" 
                class="form-control text-area" 
                placeholder="Log details (e.g. 'Feed consumed fully. No lethargy observed. Stool status normal.')"
                required
              ></textarea>
              <div class="form-actions mt-2">
                <button type="submit" class="btn btn-primary btn-sm" :disabled="logging">
                  {{ logging ? 'Updating ERPNext...' : 'Add Keeper Log Entry' }}
                </button>
              </div>
            </form>
          </div>

          <!-- Timeline -->
          <div class="timeline-section">
            <h3 class="subsection-title">Care Timeline & History</h3>
            <div class="timeline">
              <div v-for="(log, idx) in selectedAnimal.logs" :key="idx" class="timeline-item">
                <div class="timeline-dot"></div>
                <div class="timeline-content">
                  <p class="timeline-text">{{ log }}</p>
                </div>
              </div>
              <div v-if="!selectedAnimal.logs || selectedAnimal.logs.length === 0" class="text-muted text-center text-sm py-4">
                No past timeline logs registered.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue';
import { erpnextService } from '../services/erpnext';
import { Search as SearchIcon, HeartPulse as HeartPulseIcon } from 'lucide-vue-next';

export default {
  name: 'AnimalCare',
  components: {
    SearchIcon,
    HeartPulseIcon
  },
  setup() {
    const animals = ref([]);
    const searchQuery = ref('');
    const filterHealth = ref('All');
    const selectedAnimal = ref(null);
    const newLogText = ref('');
    const logging = ref(false);

    const loadAnimals = async () => {
      try {
        animals.value = await erpnextService.getAnimals();
        // Maintain selection if already chosen
        if (selectedAnimal.value) {
          const updated = animals.value.find(a => a.id === selectedAnimal.value.id);
          if (updated) selectedAnimal.value = updated;
        }
      } catch (err) {
        console.error("Failed to load animals:", err);
      }
    };

    const filteredAnimals = computed(() => {
      return animals.value.filter(a => {
        const matchesSearch = a.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
                              a.species.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
                              a.enclosure.toLowerCase().includes(searchQuery.value.toLowerCase());
        
        const matchesHealth = filterHealth.value === 'All' || a.health_status === filterHealth.value;
        
        return matchesSearch && matchesHealth;
      });
    });

    const alertCount = computed(() => {
      return animals.value.filter(a => a.health_status === 'Under Treatment').length;
    });

    const selectAnimal = (animal) => {
      selectedAnimal.value = animal;
      newLogText.value = '';
    };

    const getAnimalEmoji = (species) => {
      const lower = species.toLowerCase();
      if (lower.includes('giraffe')) return '🦒';
      if (lower.includes('elephant')) return '🐘';
      if (lower.includes('lion')) return '🦁';
      if (lower.includes('penguin')) return '🐧';
      if (lower.includes('tiger')) return '🐯';
      if (lower.includes('monkey')) return '🐒';
      if (lower.includes('bird')) return '🦅';
      return '🐾';
    };

    const getHealthClass = (status) => {
      return status === 'Healthy' ? 'badge-success' : 'badge-error';
    };

    const submitLog = async () => {
      if (!selectedAnimal.value || !newLogText.value.trim()) return;
      logging.value = true;
      try {
        const updated = await erpnextService.addAnimalLog(selectedAnimal.value.id, newLogText.value);
        // Update local list
        const idx = animals.value.findIndex(a => a.id === selectedAnimal.value.id);
        if (idx !== -1) {
          animals.value[idx] = updated;
          selectedAnimal.value = updated;
        }
        newLogText.value = '';
      } catch (err) {
        alert("Failed to submit care log to ERPNext: " + err.message);
      } finally {
        logging.value = false;
      }
    };

    const changeHealth = async (newStatus) => {
      if (!selectedAnimal.value) return;
      try {
        const updated = await erpnextService.updateAnimalHealth(selectedAnimal.value.id, newStatus);
        const idx = animals.value.findIndex(a => a.id === selectedAnimal.value.id);
        if (idx !== -1) {
          animals.value[idx] = updated;
          selectedAnimal.value = updated;
        }
      } catch (err) {
        alert("Failed to update health status on ERPNext: " + err.message);
      }
    };

    onMounted(() => {
      loadAnimals();
    });

    return {
      animals,
      searchQuery,
      filterHealth,
      selectedAnimal,
      newLogText,
      logging,
      filteredAnimals,
      alertCount,
      selectAnimal,
      getAnimalEmoji,
      getHealthClass,
      submitLog,
      changeHealth
    };
  }
};
</script>

<style scoped>
.animal-care-view {
  padding: 2rem;
}

.view-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.desk-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

@media (min-width: 1024px) {
  .desk-container {
    flex-direction: row;
    align-items: flex-start;
  }
}

.roster-section {
  flex: 1;
  padding: 1.5rem;
  max-height: 600px;
  display: flex;
  flex-direction: column;
}

.roster-section .panel-header {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

@media (min-width: 640px) {
  .roster-section .panel-header {
    flex-direction: row;
    align-items: center;
  }
}

.search-box {
  position: relative;
  flex: 1;
}

.search-icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
}

.search-input {
  width: 100%;
  padding: 0.5rem 1rem 0.5rem 2.25rem;
  background-color: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  color: var(--text-primary);
  outline: none;
  font-family: var(--font-sans);
  font-size: 0.9rem;
}

.search-input:focus {
  border-color: var(--accent-green);
}

.filter-select {
  padding: 0.5rem 1rem;
  background-color: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  color: var(--text-secondary);
  outline: none;
  font-family: var(--font-sans);
  font-size: 0.9rem;
}

.animals-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  overflow-y: auto;
  flex: 1;
}

.animal-row-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1rem;
  background-color: var(--bg-tertiary);
  border-radius: 10px;
  border: 1px solid var(--border-color);
  cursor: pointer;
  transition: transform 0.2s, border-color 0.2s;
}

.animal-row-card:hover {
  transform: translateX(4px);
  border-color: var(--border-glow);
}

.animal-row-card.active {
  border-color: var(--accent-green);
  background-color: var(--accent-green-light);
}

.animal-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background-color: var(--bg-secondary);
  border-radius: 8px;
  font-size: 1.25rem;
  border: 1px solid var(--border-color);
}

.row-meta {
  display: flex;
  flex-direction: column;
}

.name-row {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.name-row .name {
  font-size: 0.9rem;
  color: var(--text-primary);
}

.empty-list {
  padding: 3rem 1rem;
}

.ml-auto { margin-left: auto; }

/* Detail section panel */
.detail-section {
  flex: 1.3;
}

.no-selection {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  padding: 2rem;
  text-align: center;
}

.pulse-icon {
  margin-bottom: 1.5rem;
  animation: float 3s ease-in-out infinite;
  opacity: 0.3;
}

.detail-card {
  padding: 2rem;
}

.profile-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--border-color);
}

.profile-main {
  display: flex;
  align-items: center;
  gap: 1.25rem;
}

.profile-emoji {
  font-size: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  background-color: var(--bg-tertiary);
  border-radius: 12px;
  border: 1px solid var(--border-color);
}

.status-select {
  min-width: 140px;
  font-size: 0.85rem;
  padding: 0.4rem 0.75rem;
}

/* Specifications Grid */
.spec-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.spec-item {
  display: flex;
  flex-direction: column;
  padding: 0.75rem;
  background-color: var(--bg-tertiary);
  border-radius: 8px;
  border: 1px solid var(--border-color);
}

.spec-item .label {
  font-size: 0.75rem;
  color: var(--text-secondary);
  text-transform: uppercase;
  margin-bottom: 0.25rem;
}

.spec-item .value {
  font-size: 0.9rem;
}

.text-green { color: var(--status-success); }

/* Log Writing Section */
.log-writer-section {
  background-color: var(--bg-tertiary);
  border-radius: 10px;
  padding: 1.25rem;
  margin-bottom: 1.5rem;
  border: 1px solid var(--border-color);
}

.subsection-title {
  font-size: 0.95rem;
  font-weight: 600;
  margin-bottom: 0.75rem;
  color: var(--text-primary);
}

.text-area {
  resize: vertical;
  background-color: var(--bg-secondary);
  font-size: 0.85rem;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
}

/* Care Timeline */
.timeline-section {
  display: flex;
  flex-direction: column;
}

.timeline {
  display: flex;
  flex-direction: column;
  margin-left: 0.5rem;
  border-left: 2px solid var(--border-color);
  padding-left: 1.25rem;
}

.timeline-item {
  position: relative;
  padding-bottom: 1rem;
}

.timeline-item:last-child {
  padding-bottom: 0;
}

.timeline-dot {
  position: absolute;
  left: calc(-1.25rem - 6px);
  top: 4px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: var(--accent-green);
  border: 2px solid var(--bg-secondary);
}

.timeline-content {
  background-color: var(--bg-tertiary);
  border-radius: 6px;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--border-color);
}

.timeline-text {
  font-size: 0.85rem;
  line-height: 1.4;
  color: var(--text-primary);
}
</style>

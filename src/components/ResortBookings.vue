<template>
  <div class="resort-view">
    <!-- Header -->
    <div class="view-header">
      <div>
        <h1 class="text-gradient">Resort Bookings</h1>
        <p class="text-muted">Manage guest accommodations and check-in timelines</p>
      </div>
      <button class="btn btn-primary" @click="showAddModal = true">
        <PlusIcon size="16" /> New Booking
      </button>
    </div>

    <!-- Overview Row -->
    <div class="resort-stats-grid">
      <div class="glass-card stat-mini">
        <div class="stat-meta">
          <span class="label">Total Rooms</span>
          <h3>30</h3>
        </div>
        <div class="mini-progress-bar"><div class="fill" style="width: 100%"></div></div>
      </div>
      <div class="glass-card stat-mini">
        <div class="stat-meta">
          <span class="label">Occupied</span>
          <h3>{{ stats.occupiedCount }}</h3>
        </div>
        <div class="mini-progress-bar"><div class="fill occupied" :style="{ width: (stats.occupiedCount / 30 * 100) + '%' }"></div></div>
      </div>
      <div class="glass-card stat-mini">
        <div class="stat-meta">
          <span class="label">Confirmed (Arriving)</span>
          <h3>{{ stats.confirmedCount }}</h3>
        </div>
        <div class="mini-progress-bar"><div class="fill confirmed" :style="{ width: (stats.confirmedCount / 30 * 100) + '%' }"></div></div>
      </div>
      <div class="glass-card stat-mini">
        <div class="stat-meta">
          <span class="label">Available Rooms</span>
          <h3>{{ 30 - stats.occupiedCount }}</h3>
        </div>
        <div class="mini-progress-bar"><div class="fill available" :style="{ width: ((30 - stats.occupiedCount) / 30 * 100) + '%' }"></div></div>
      </div>
    </div>

    <!-- Main Section: Bookings Table -->
    <div class="glass-panel bookings-panel">
      <div class="panel-header">
        <div class="search-box">
          <SearchIcon size="16" class="search-icon" />
          <input type="text" v-model="searchQuery" placeholder="Search guests, rooms..." class="search-input" />
        </div>
        <div class="filter-group">
          <button 
            v-for="f in ['All', 'Confirmed', 'Occupied', 'Checked Out']" 
            :key="f" 
            class="filter-btn"
            :class="{ active: filterStatus === f }"
            @click="filterStatus = f"
          >
            {{ f }}
          </button>
        </div>
      </div>

      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Booking ID</th>
              <th>Guest Details</th>
              <th>Room Assignment</th>
              <th>Schedule</th>
              <th>Billing (AED)</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="b in filteredBookings" :key="b.name">
              <td class="id-cell font-mono">{{ b.name }}</td>
              <td>
                <div class="guest-info">
                  <span class="avatar">{{ b.guest_name[0] }}</span>
                  <div class="name-details">
                    <span class="guest-name">{{ b.guest_name }}</span>
                  </div>
                </div>
              </td>
              <td>
                <div class="room-details">
                  <span class="room-no font-mono">{{ b.room_no }}</span>
                  <span class="room-type text-muted">{{ b.room_type }}</span>
                </div>
              </td>
              <td>
                <div class="schedule-details text-sm">
                  <div><strong class="text-green">In:</strong> {{ b.check_in }}</div>
                  <div><strong class="text-red">Out:</strong> {{ b.check_out }}</div>
                </div>
              </td>
              <td>
                <div class="billing-val font-semibold">
                  AED {{ b.total_amount.toLocaleString() }}
                </div>
              </td>
              <td>
                <span class="badge" :class="getBookingStatusClass(b.status)">{{ b.status }}</span>
              </td>
              <td>
                <div class="action-buttons">
                  <button 
                    v-if="b.status === 'Confirmed'" 
                    class="btn btn-sm btn-success" 
                    @click="updateStatus(b.name, 'Occupied')"
                  >
                    Check In
                  </button>
                  <button 
                    v-if="b.status === 'Occupied'" 
                    class="btn btn-sm btn-warning" 
                    @click="updateStatus(b.name, 'Checked Out')"
                  >
                    Check Out
                  </button>
                  <span v-if="b.status === 'Checked Out'" class="text-muted text-xs">Completed</span>
                </div>
              </td>
            </tr>
            <tr v-if="filteredBookings.length === 0">
              <td colspan="7" class="empty-row text-center text-muted">
                No resort bookings found matching current filters.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Create Booking Modal -->
    <div v-if="showAddModal" class="modal-overlay" @click.self="showAddModal = false">
      <div class="glass-panel modal-content animate-slide-up">
        <div class="modal-header">
          <h2 class="text-gradient">Create Resort Booking</h2>
          <button class="close-btn" @click="showAddModal = false">&times;</button>
        </div>
        <form @submit.prevent="submitBooking">
          <div class="modal-body">
            <div class="form-group">
              <label>Guest Full Name</label>
              <input type="text" v-model="form.guest_name" required class="form-control" placeholder="e.g. John Doe" />
            </div>

            <div class="form-row">
              <div class="form-group half">
                <label>Room/Chalet Type</label>
                <select v-model="form.room_type" class="form-control" @change="autoSelectRoom">
                  <option value="Standard Room">Standard Room</option>
                  <option value="Family Chalet">Family Chalet</option>
                  <option value="Giraffe View Suite">Giraffe View Suite</option>
                  <option value="Wildlife Villa">Wildlife Villa</option>
                </select>
              </div>
              <div class="form-group half">
                <label>Room Number</label>
                <input type="text" v-model="form.room_no" required class="form-control" placeholder="e.g. C-104" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group half">
                <label>Check In Date</label>
                <input type="date" v-model="form.check_in" required class="form-control" />
              </div>
              <div class="form-group half">
                <label>Check Out Date</label>
                <input type="date" v-model="form.check_out" required class="form-control" />
              </div>
            </div>

            <div class="form-group">
              <label>Total Price (AED)</label>
              <input type="number" v-model.number="form.total_amount" required class="form-control" placeholder="e.g. 2400" />
            </div>
            
            <div v-if="error" class="error-banner">
              {{ error }}
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="showAddModal = false">Cancel</button>
            <button type="submit" class="btn btn-primary" :disabled="submitting">
              {{ submitting ? 'Submitting to ERPNext...' : 'Confirm Booking' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue';
import { erpnextService } from '../services/erpnext';
import { Plus as PlusIcon, Search as SearchIcon } from 'lucide-vue-next';

export default {
  name: 'ResortBookings',
  components: {
    PlusIcon,
    SearchIcon
  },
  setup() {
    const bookings = ref([]);
    const searchQuery = ref('');
    const filterStatus = ref('All');
    const showAddModal = ref(false);
    const submitting = ref(false);
    const error = ref('');

    const form = ref({
      guest_name: '',
      room_type: 'Family Chalet',
      room_no: 'C-104',
      check_in: '',
      check_out: '',
      total_amount: 1500
    });

    const loadBookings = async () => {
      try {
        bookings.value = await erpnextService.getBookings();
      } catch (err) {
        console.error("Failed to load bookings:", err);
      }
    };

    const stats = computed(() => {
      const occupiedCount = bookings.value.filter(b => b.status === 'Occupied').length;
      const confirmedCount = bookings.value.filter(b => b.status === 'Confirmed').length;
      return { occupiedCount, confirmedCount };
    });

    const filteredBookings = computed(() => {
      return bookings.value.filter(b => {
        const matchesSearch = b.guest_name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
                              b.room_no.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
                              b.name.toLowerCase().includes(searchQuery.value.toLowerCase());
        
        const matchesFilter = filterStatus.value === 'All' || b.status === filterStatus.value;
        
        return matchesSearch && matchesFilter;
      });
    });

    const autoSelectRoom = () => {
      // Set typical room number prefix and default price based on room type selection
      const prefixes = {
        'Standard Room': { prefix: 'R-30', price: 600 },
        'Family Chalet': { prefix: 'C-10', price: 1200 },
        'Giraffe View Suite': { prefix: 'G-20', price: 2500 },
        'Wildlife Villa': { prefix: 'V-00', price: 4200 }
      };
      
      const details = prefixes[form.value.room_type];
      if (details) {
        const randomNum = Math.floor(Math.random() * 5) + 1; // 1 to 5
        form.value.room_no = `${details.prefix}${randomNum}`;
        form.value.total_amount = details.price * 2; // assume 2 nights
      }
    };

    const submitBooking = async () => {
      submitting.value = true;
      error.value = '';
      try {
        const result = await erpnextService.createBooking(form.value);
        bookings.value.unshift(result);
        
        // Reset form and close
        form.value = {
          guest_name: '',
          room_type: 'Family Chalet',
          room_no: 'C-104',
          check_in: '',
          check_out: '',
          total_amount: 1500
        };
        showAddModal.value = false;
      } catch (err) {
        error.value = err.message || "Failed to create booking on ERPNext.";
      } finally {
        submitting.value = false;
      }
    };

    const updateStatus = async (bookingName, newStatus) => {
      try {
        const updated = await erpnextService.updateBookingStatus(bookingName, newStatus);
        const idx = bookings.value.findIndex(b => b.name === bookingName);
        if (idx !== -1) {
          bookings.value[idx] = updated;
        }
      } catch (err) {
        alert("Failed to update status on ERPNext: " + err.message);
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
      // Set today & tomorrow as default check in/out dates
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 2);
      
      form.value.check_in = today.toISOString().split('T')[0];
      form.value.check_out = tomorrow.toISOString().split('T')[0];
      
      loadBookings();
    });

    return {
      bookings,
      searchQuery,
      filterStatus,
      showAddModal,
      submitting,
      error,
      form,
      stats,
      filteredBookings,
      submitBooking,
      updateStatus,
      autoSelectRoom,
      getBookingStatusClass
    };
  }
};
</script>

<style scoped>
.resort-view {
  padding: 2rem;
}

.view-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

/* Stats Mini Cards */
.resort-stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-mini {
  padding: 1.25rem;
}

.stat-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.stat-meta .label {
  font-size: 0.8rem;
  color: var(--text-secondary);
  font-weight: 500;
  text-transform: uppercase;
}

.stat-meta h3 {
  font-size: 1.5rem;
  font-weight: 700;
}

.mini-progress-bar {
  width: 100%;
  height: 4px;
  background-color: var(--border-color);
  border-radius: 2px;
  overflow: hidden;
}

.mini-progress-bar .fill {
  height: 100%;
  border-radius: 2px;
  background-color: var(--text-muted);
}

.mini-progress-bar .fill.occupied { background-color: var(--status-success); }
.mini-progress-bar .fill.confirmed { background-color: var(--status-info); }
.mini-progress-bar .fill.available { background-color: var(--accent-green); }

/* Bookings Panel */
.bookings-panel {
  padding: 1.5rem;
}

.panel-header {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

@media (min-width: 768px) {
  .panel-header {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
  }
}

.search-box {
  position: relative;
  width: 100%;
  max-width: 320px;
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

.filter-group {
  display: flex;
  gap: 0.5rem;
  overflow-x: auto;
  padding-bottom: 0.25rem;
}

.filter-btn {
  padding: 0.4rem 1rem;
  background-color: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  color: var(--text-secondary);
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  font-family: var(--font-sans);
}

.filter-btn:hover {
  background-color: var(--border-color);
}

.filter-btn.active {
  background-color: var(--accent-green-light);
  border-color: var(--accent-green);
  color: var(--accent-green);
}

/* Table overrides */
.id-cell {
  color: var(--accent-green);
  font-weight: 600;
  font-size: 0.85rem;
}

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
  background: linear-gradient(135deg, var(--accent-green-light), var(--border-glow));
  color: var(--accent-green);
  font-weight: 700;
}

.guest-name {
  font-weight: 600;
  color: var(--text-primary);
}

.room-details {
  display: flex;
  flex-direction: column;
}

.room-no {
  font-weight: 600;
  color: var(--text-primary);
}

.room-type {
  font-size: 0.75rem;
}

.text-green { color: var(--status-success); }
.text-red { color: var(--status-error); }

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.btn-xs {
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
}

.empty-row {
  padding: 3rem 1rem !important;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.6);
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
  max-height: 90vh;
  overflow-y: auto;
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
  line-height: 1;
}

.close-btn:hover {
  color: var(--text-primary);
}

.form-row {
  display: flex;
  gap: 1rem;
}

.half {
  flex: 1;
}

.error-banner {
  padding: 0.75rem;
  background-color: var(--status-error-bg);
  border: 1px solid var(--status-error);
  color: var(--status-error);
  border-radius: 8px;
  font-size: 0.85rem;
  margin-top: 1rem;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
}

.btn-success {
  background-color: var(--status-success-bg);
  color: var(--status-success);
  border-color: rgba(72, 187, 120, 0.2);
}

.btn-success:hover {
  background-color: var(--status-success);
  color: white;
}

.btn-warning {
  background-color: var(--status-warning-bg);
  color: var(--status-warning);
  border-color: rgba(236, 201, 75, 0.2);
}

.btn-warning:hover {
  background-color: var(--status-warning);
  color: #0f291e;
}

/* Animations */
.animate-slide-up {
  animation: slide-up 0.3s ease-out forwards;
}

@keyframes slide-up {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
</style>

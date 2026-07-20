<template>
  <div class="my-epzr-view">
    <!-- Header welcoming Abdallah -->
    <div class="welcome-banner glass-panel mb-6">
      <div class="welcome-text">
        <span class="greeting text-muted">Good morning,</span>
        <h2 class="guest-name text-gradient">Abdallah Al-Mansoori</h2>
        <span class="role text-muted">IT & Digital Transformation | EPZR Group</span>
      </div>
      <!-- Time Clock widget -->
      <div class="clock-widget">
        <div class="clock-time">{{ currentTime }}</div>
        <div class="clock-date">Saturday, 18 July 2026</div>
        <div class="clock-actions">
          <button 
            class="btn btn-sm" 
            :class="checkedIn ? 'btn-danger' : 'btn-primary'" 
            @click="toggleCheckIn"
          >
            <ClockIcon size="14" /> {{ checkedIn ? 'Clock Out' : 'Clock In' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Attendance Shift Status Panel -->
    <div class="shift-panel glass-card mb-6">
      <div class="shift-stats">
        <div class="stat">
          <span class="label">Today's Shift</span>
          <span class="val font-semibold">08:00 AM – 05:00 PM</span>
        </div>
        <div class="stat border-left">
          <span class="label">Check In Status</span>
          <span class="val font-semibold" :class="checkedIn ? 'text-green' : 'text-danger'">
            {{ checkedIn ? 'Checked In at ' + checkInTime : 'Checked Out' }}
          </span>
        </div>
        <div class="stat border-left">
          <span class="label">Working Time</span>
          <span class="val font-semibold">{{ workingTime }}</span>
        </div>
      </div>
      <div class="shift-progress" v-if="checkedIn">
        <div class="progress-bar"><div class="fill" style="width: 52%"></div></div>
        <span class="text-xs text-muted">Progress to shift completion: 4h 42m left</span>
      </div>
    </div>

    <!-- Primary Quick Actions Panel -->
    <div class="quick-actions mb-6">
      <div class="action-card glass-panel" @click="openLeaveWizard">
        <span class="emoji">✈️</span>
        <span class="title">Request Leave</span>
      </div>
      <div class="action-card glass-panel" @click="openRequestCenter">
        <span class="emoji">📝</span>
        <span class="title">Submit Request</span>
      </div>
      <div class="action-card glass-panel" @click="showNotImplemented('Attendance Correction')">
        <span class="emoji">🗓️</span>
        <span class="title">Correction</span>
      </div>
      <div class="action-card glass-panel" @click="showNotImplemented('Payslip PDF Download')">
        <span class="emoji">💵</span>
        <span class="title">Download Payslip</span>
      </div>
    </div>

    <!-- Grid Columns: My Day Timeline + Calendar -->
    <div class="my-epzr-grid">
      <!-- Left: Timeline My Day -->
      <div class="glass-panel timeline-card">
        <h3 class="card-title">My Day</h3>
        <p class="text-muted text-xs mb-4">Chronological workflow logs for today</p>
        <div class="timeline">
          <div class="timeline-item" v-for="item in myDay" :key="item.time">
            <div class="time-label font-mono text-xs">{{ item.time }}</div>
            <div class="timeline-dot"></div>
            <div class="timeline-content">
              <span class="title font-semibold">{{ item.title }}</span>
              <p class="desc text-muted text-xs">{{ item.description }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Calendar Overview -->
      <div class="glass-panel calendar-card">
        <div class="calendar-header mb-4">
          <h3 class="card-title">Attendance Overview</h3>
          <span class="month font-semibold text-gradient">July 2026</span>
        </div>
        <!-- Calendar Grid -->
        <div class="calendar-grid">
          <div class="day-header" v-for="d in ['M', 'T', 'W', 'T', 'F', 'S', 'S']" :key="d">{{ d }}</div>
          <!-- Grid Items -->
          <div 
            v-for="day in calendarDays" 
            :key="day.date" 
            class="calendar-day" 
            :class="[day.statusClass, { selected: selectedDate && selectedDate.date === day.date }]"
            @click="selectCalendarDate(day)"
          >
            {{ day.dayNum }}
          </div>
        </div>

        <!-- Legend -->
        <div class="calendar-legend">
          <span class="item"><span class="dot green"></span>Present</span>
          <span class="item"><span class="dot amber"></span>Late</span>
          <span class="item"><span class="dot blue"></span>Leave</span>
          <span class="item"><span class="dot grey"></span>Off</span>
        </div>

        <!-- Selected Day bottom sheet info -->
        <div class="selected-day-details" v-if="selectedDate">
          <h4 class="font-semibold text-gradient">{{ selectedDate.dayNum }} July 2026 details:</h4>
          <div class="details-row text-xs mt-2">
            <div>Shift: {{ selectedDate.shift || '08:00 AM - 05:00 PM' }}</div>
            <div>In: {{ selectedDate.check_in || 'N/A' }} | Out: {{ selectedDate.check_out || 'N/A' }}</div>
            <div>Status: <span class="badge badge-sm" :class="selectedDate.badgeClass">{{ selectedDate.status }}</span></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Active Requests & Leave Progress -->
    <div class="glass-panel active-requests-card mt-6">
      <h3 class="card-title mb-4">Active HR Applications</h3>
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Application ID</th>
              <th>Type</th>
              <th>Date Range</th>
              <th>Duration</th>
              <th>Handover</th>
              <th>Approval Journey</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="l in leaves" :key="l.id">
              <td class="font-mono text-gradient font-bold">{{ l.id }}</td>
              <td>{{ l.type }}</td>
              <td>{{ l.from_date }} to {{ l.to_date }}</td>
              <td>{{ l.days }} working days</td>
              <td>{{ l.handover }}</td>
              <td>
                <div class="pipeline-container text-xs">
                  <div class="step checked">Sub</div>
                  <div class="line" :class="{ checked: l.status !== 'Awaiting Manager' }"></div>
                  <div class="step" :class="{ checked: l.status === 'Approved' || l.status === 'Awaiting HR' }">Mgr</div>
                  <div class="line" :class="{ checked: l.status === 'Approved' }"></div>
                  <div class="step" :class="{ checked: l.status === 'Approved' }">HR</div>
                </div>
              </td>
              <td>
                <span class="badge" :class="l.status === 'Approved' ? 'badge-success' : 'badge-warning'">
                  {{ l.status }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Leave Request 3-Step Wizard Modal -->
    <div v-if="showLeaveModal" class="modal-overlay" @click.self="showLeaveModal = false">
      <div class="glass-panel modal-content animate-slide-up">
        <div class="modal-header">
          <h2 class="text-gradient">Leave Request Wizard</h2>
          <button class="close-btn" @click="showLeaveModal = false">&times;</button>
        </div>

        <!-- Wizard Step Indicators -->
        <div class="wizard-steps mb-6">
          <div class="step-indicator" :class="{ active: step === 1, done: step > 1 }">1</div>
          <div class="line" :class="{ done: step > 1 }"></div>
          <div class="step-indicator" :class="{ active: step === 2, done: step > 2 }">2</div>
          <div class="line" :class="{ done: step > 2 }"></div>
          <div class="step-indicator" :class="{ active: step === 3 }">3</div>
        </div>

        <form @submit.prevent="submitLeave">
          <!-- Step 1: Type & Dates -->
          <div v-if="step === 1" class="step-body">
            <h4 class="mb-4">Step 1 — Leave details and schedule</h4>
            <div class="form-group">
              <label>Leave Type</label>
              <select v-model="form.type" class="form-control">
                <option value="Annual Leave">Annual Leave</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Casual Leave">Casual Leave</option>
              </select>
            </div>
            <div class="form-row">
              <div class="form-group half">
                <label>From Date</label>
                <input type="date" v-model="form.from_date" class="form-control" required />
              </div>
              <div class="form-group half">
                <label>To Date</label>
                <input type="date" v-model="form.to_date" class="form-control" required />
              </div>
            </div>
          </div>

          <!-- Step 2: Balance & Handover -->
          <div v-if="step === 2" class="step-body">
            <h4 class="mb-4">Step 2 — Handover & Balances</h4>
            <div class="balance-card glass-panel mb-4">
              <div>Available Balance before Request: <strong class="text-gradient">18 days</strong></div>
              <div>Estimated Balance after Approval: <strong class="text-green">{{ 18 - formDays }} days</strong></div>
            </div>
            <div class="form-group">
              <label>Handover Employee Coordinator</label>
              <select v-model="form.handover" class="form-control">
                <option value="Jinesh Jain">Jinesh Jain (Operations)</option>
                <option value="Elena Rostova">Elena Rostova (Administration)</option>
                <option value="Aisha Al-Romaithi">Aisha Al-Romaithi (Finance)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Reason (Optional)</label>
              <textarea v-model="form.reason" class="form-control" placeholder="Optional notes..."></textarea>
            </div>
          </div>

          <!-- Step 3: Review & Submit -->
          <div v-if="step === 3" class="step-body">
            <h4 class="mb-4">Step 3 — Review and submit application</h4>
            <div class="review-details glass-panel mb-4">
              <div class="review-row"><span>Type:</span><strong>{{ form.type }}</strong></div>
              <div class="review-row"><span>Dates:</span><strong>{{ form.from_date }} to {{ form.to_date }} ({{ formDays }} days)</strong></div>
              <div class="review-row"><span>Handover:</span><strong>{{ form.handover }}</strong></div>
              <div class="review-row mt-2 pt-2 border-top">
                <span>First Approver:</span><strong class="text-gradient">Department Manager</strong>
              </div>
              <div class="review-row">
                <span>Next Validation step:</span><strong class="text-muted">HRMS Operations</strong>
              </div>
            </div>
          </div>

          <!-- Error Alert -->
          <div v-if="error" class="error-banner">
            {{ error }}
          </div>

          <!-- Actions footer -->
          <div class="modal-footer">
            <button v-if="step > 1" type="button" class="btn btn-secondary" @click="step--">Back</button>
            <button v-if="step < 3" type="button" class="btn btn-primary" @click="nextStep">Next</button>
            <button v-if="step === 3" type="submit" class="btn btn-primary" :disabled="submitting">
              {{ submitting ? 'Syncing with ERPNext HRMS...' : 'Submit Application' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Unified Request Centre Popup -->
    <div v-if="showRequestModal" class="modal-overlay" @click.self="showRequestModal = false">
      <div class="glass-panel modal-content request-modal animate-slide-up">
        <div class="modal-header">
          <h2 class="text-gradient">Unified Request Centre</h2>
          <button class="close-btn" @click="showRequestModal = false">&times;</button>
        </div>
        <div class="request-grid">
          <div 
            v-for="r in requestCategories" 
            :key="r.label" 
            class="request-option glass-panel"
            @click="selectRequest(r.label)"
          >
            <span class="emoji">{{ r.emoji }}</span>
            <span class="label font-semibold">{{ r.label }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue';
import { erpnextService } from '../services/erpnext';
import { Clock as ClockIcon } from 'lucide-vue-next';

export default {
  name: 'MyEpzr',
  components: {
    ClockIcon
  },
  setup() {
    const checkedIn = ref(true);
    const checkInTime = ref('08:11 AM');
    const workingTime = ref('04h 42m');
    const currentTime = ref('12:54 PM');
    const step = ref(1);
    const submitting = ref(false);
    const error = ref('');

    const showLeaveModal = ref(false);
    const showRequestModal = ref(false);

    const leaves = ref([]);
    const attendanceLogs = ref([]);
    const selectedDate = ref(null);

    const form = ref({
      type: 'Annual Leave',
      from_date: '2026-07-23',
      to_date: '2026-07-25',
      handover: 'Elena Rostova',
      reason: ''
    });

    const myDay = [
      { time: '08:00 AM', title: 'Shift started', description: 'Present check-in log updated in ERPNext.' },
      { time: '09:30 AM', title: 'CRM Lead Routing Check', description: 'Assigned 8 hot leads from Meta ads.' },
      { time: '11:00 AM', title: 'Purchase Request MAT-MR-2026-00313', description: 'CCTV replacement pending department head signature.' },
      { time: '01:00 PM', title: 'Digital Transformation Sync', description: 'Zoo Resort integration checklist align.' },
      { time: '05:00 PM', title: 'Shift completion', description: 'Clock out timestamp due.' }
    ];

    const requestCategories = [
      { label: 'IT Support', emoji: '💻' },
      { label: 'Maintenance', emoji: '🔧' },
      { label: 'HR Request', emoji: '📁' },
      { label: 'Purchase Request', emoji: '🛍️' },
      { label: 'Uniform Request', emoji: '👕' },
      { label: 'Access Card Request', emoji: '🔑' }
    ];

    const loadData = async () => {
      try {
        leaves.value = await erpnextService.getMyLeaves();
        attendanceLogs.value = await erpnextService.getMyAttendance();
      } catch (err) {
        console.error("Failed to load HR data:", err);
      }
    };

    const toggleCheckIn = async () => {
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      checkedIn.value = !checkedIn.value;
      if (checkedIn.value) {
        checkInTime.value = timeStr;
        workingTime.value = "00h 01m";
        await erpnextService.logCheckIn(timeStr);
      } else {
        workingTime.value = "04h 42m";
      }
      loadData();
    };

    const formDays = computed(() => {
      const start = new Date(form.value.from_date);
      const end = new Date(form.value.to_date);
      if (isNaN(start) || isNaN(end)) return 0;
      const diff = end - start;
      return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1);
    });

    // Populate Visual Attendance calendar
    const calendarDays = computed(() => {
      const days = [];
      const totalDays = 31; // July has 31 days
      
      for (let i = 1; i <= totalDays; i++) {
        const dayStr = `2026-07-${String(i).padStart(2, '0')}`;
        const log = attendanceLogs.value.find(l => l.date === dayStr);
        
        let statusClass = 'off';
        let status = 'Rest Day';
        let badgeClass = 'badge-secondary';
        
        if (log) {
          status = log.status;
          if (log.status === 'Present') {
            statusClass = 'present';
            badgeClass = 'badge-success';
          } else if (log.status === 'Late') {
            statusClass = 'late';
            badgeClass = 'badge-warning';
          } else if (log.status.includes('Leave')) {
            statusClass = 'leave';
            badgeClass = 'badge-info';
          }
        }
        
        days.push({
          date: dayStr,
          dayNum: i,
          status,
          statusClass,
          badgeClass,
          check_in: log ? log.check_in : '',
          check_out: log ? log.check_out : '',
          shift: log ? log.shift : ''
        });
      }
      return days;
    });

    const selectCalendarDate = (day) => {
      selectedDate.value = day;
    };

    const openLeaveWizard = () => {
      step.value = 1;
      showLeaveModal.value = true;
      error.value = '';
    };

    const openRequestCenter = () => {
      showRequestModal.value = true;
    };

    const selectRequest = (type) => {
      alert(`Initiated: ${type}. Opening simplified digital form linked to ERPNext DocType...`);
      showRequestModal.value = false;
    };

    const showNotImplemented = (feature) => {
      alert(`${feature} is simulated in this sandbox environment. Document download routes directly via ERPNext HRMS.`);
    };

    const nextStep = () => {
      if (step.value === 1) {
        const start = new Date(form.value.from_date);
        const end = new Date(form.value.to_date);
        if (end < start) {
          error.value = "To Date cannot be before From Date.";
          return;
        }
      }
      error.value = '';
      step.value++;
    };

    const submitLeave = async () => {
      submitting.value = true;
      error.value = '';
      try {
        const leavePayload = {
          type: form.value.type,
          from_date: form.value.from_date,
          to_date: form.value.to_date,
          days: formDays.value,
          handover: form.value.handover,
          reason: form.value.reason
        };

        const result = await erpnextService.requestLeave(leavePayload);
        leaves.value.unshift(result);
        
        showLeaveModal.value = false;
        alert(`Leave Application submitted successfully to ERPNext! Pending Manager review.`);
      } catch (err) {
        error.value = err.message || "Failed to submit leave request.";
      } finally {
        submitting.value = false;
      }
    };

    onMounted(() => {
      // Sync clock timer
      setInterval(() => {
        const now = new Date();
        currentTime.value = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }, 10000);

      loadData();
    });

    return {
      checkedIn,
      checkInTime,
      workingTime,
      currentTime,
      showLeaveModal,
      showRequestModal,
      step,
      form,
      formDays,
      error,
      submitting,
      leaves,
      myDay,
      requestCategories,
      calendarDays,
      selectedDate,
      toggleCheckIn,
      selectCalendarDate,
      openLeaveWizard,
      openRequestCenter,
      selectRequest,
      showNotImplemented,
      nextStep,
      submitLeave
    };
  }
};
</script>

<style scoped>
.my-epzr-view {
  padding: 1.5rem;
}

.welcome-banner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2rem;
  background-color: var(--accent-primary-light);
  border-color: rgba(212, 20, 100, 0.15);
}

.guest-name {
  font-size: 1.85rem;
  font-weight: 800;
  margin: 0.25rem 0;
}

.welcome-banner .role {
  font-size: 0.85rem;
  font-weight: 500;
}

.clock-widget {
  text-align: right;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
}

.clock-time {
  font-size: 1.75rem;
  font-weight: 800;
  color: var(--accent-primary);
}

.clock-date {
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.clock-actions {
  margin-top: 0.5rem;
}

.mb-6 { margin-bottom: 1.5rem; }
.mt-6 { margin-top: 1.5rem; }

/* Shift stats styling */
.shift-stats {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 0.5rem;
}

.shift-stats .stat {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 0 1rem;
}

.shift-stats .stat.border-left {
  border-left: 1px solid var(--border-color);
}

.shift-stats .stat .label {
  font-size: 0.75rem;
  color: var(--text-muted);
  text-transform: uppercase;
  font-weight: 600;
}

.shift-stats .stat .val {
  font-size: 1.1rem;
  margin-top: 0.25rem;
}

.shift-progress {
  border-top: 1px solid var(--border-color);
  padding-top: 0.75rem;
  margin-top: 0.75rem;
}

.progress-bar {
  width: 100%;
  height: 6px;
  background-color: var(--bg-tertiary);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 0.4rem;
}

.progress-bar .fill {
  height: 100%;
  background: linear-gradient(90deg, var(--accent-primary), var(--accent-secondary));
}

.text-green { color: var(--status-success); }
.text-danger { color: var(--status-danger); }

/* Quick Actions Cards */
.quick-actions {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
}

.action-card {
  padding: 1.25rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  cursor: pointer;
  background-color: var(--bg-secondary);
}

.action-card .emoji {
  font-size: 1.75rem;
}

.action-card .title {
  font-size: 0.95rem;
  font-weight: 600;
}

.action-card:hover {
  transform: translateY(-2px);
  border-color: var(--accent-primary);
}

/* Day timeline + calendar */
.my-epzr-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
}

@media (min-width: 1024px) {
  .my-epzr-grid {
    grid-template-columns: 1fr 1fr;
  }
}

.timeline-card, .calendar-card {
  padding: 2rem;
}

.card-title {
  font-size: 1.1rem;
  font-weight: 700;
}

.timeline {
  display: flex;
  flex-direction: column;
  padding-left: 1rem;
  border-left: 2px solid var(--border-color);
  margin-left: 4.5rem; /* Space for the time label */
}

.timeline-item {
  position: relative;
  padding-bottom: 1.5rem;
}

.timeline-item:last-child {
  padding-bottom: 0;
}

.time-label {
  position: absolute;
  left: -5.5rem;
  top: 2px;
  width: 4rem;
  text-align: right;
  color: var(--text-secondary);
  font-weight: 600;
}

.timeline-dot {
  position: absolute;
  left: calc(-1rem - 6px);
  top: 4px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: var(--accent-primary);
  border: 2px solid var(--bg-secondary);
}

.timeline-content {
  background-color: var(--bg-secondary);
  border-radius: 8px;
  padding: 0.5rem 0.85rem;
  border: 1px solid var(--border-color);
}

.timeline-content .title {
  font-size: 0.85rem;
}

/* Calendar styling */
.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 0.4rem;
}

.day-header {
  text-align: center;
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--text-muted);
  padding: 0.25rem 0;
}

.calendar-day {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
  font-weight: 600;
  border-radius: 6px;
  cursor: pointer;
  background-color: var(--bg-tertiary);
  border: 1px solid transparent;
}

.calendar-day.present { background-color: var(--status-success-bg); color: var(--status-success); }
.calendar-day.late { background-color: var(--status-warning-bg); color: var(--status-warning); }
.calendar-day.leave { background-color: var(--status-info-bg); color: var(--status-info); }
.calendar-day.off { background-color: var(--bg-tertiary); color: var(--text-muted); }

.calendar-day:hover {
  border-color: var(--accent-primary);
}

.calendar-day.selected {
  outline: 2px solid var(--accent-primary);
  outline-offset: -2px;
}

.calendar-legend {
  display: flex;
  gap: 0.85rem;
  justify-content: center;
  font-size: 0.75rem;
  color: var(--text-secondary);
  margin-top: 1rem;
}

.calendar-legend .item {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.calendar-legend .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.calendar-legend .dot.green { background-color: var(--status-success); }
.calendar-legend .dot.amber { background-color: var(--status-warning); }
.calendar-legend .dot.blue { background-color: var(--status-info); }
.calendar-legend .dot.grey { background-color: var(--text-muted); }

.selected-day-details {
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px dashed var(--border-color);
}

.details-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* Active Leaves Pipeline */
.active-requests-card {
  padding: 1.5rem;
}

.pipeline-container {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.pipeline-container .step {
  width: 28px;
  height: 18px;
  border-radius: 4px;
  background-color: var(--bg-tertiary);
  color: var(--text-muted);
  font-size: 0.65rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
}

.pipeline-container .step.checked {
  background-color: var(--accent-primary-light);
  color: var(--accent-primary);
}

.pipeline-container .line {
  flex: 1;
  height: 2px;
  background-color: var(--bg-tertiary);
  min-width: 15px;
}

.pipeline-container .line.checked {
  background-color: var(--accent-primary);
}

/* Leave Wizard Modal styles */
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

.wizard-steps {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.step-indicator {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid var(--border-color);
  background-color: var(--bg-secondary);
  color: var(--text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.9rem;
}

.step-indicator.active {
  border-color: var(--accent-primary);
  background-color: var(--accent-primary-light);
  color: var(--accent-primary);
}

.step-indicator.done {
  border-color: var(--status-success);
  background-color: var(--status-success-bg);
  color: var(--status-success);
}

.wizard-steps .line {
  width: 50px;
  height: 2px;
  background-color: var(--border-color);
}

.wizard-steps .line.done {
  background-color: var(--status-success);
}

.form-row {
  display: flex;
  gap: 1rem;
}

.half {
  flex: 1;
}

.balance-card {
  padding: 1rem;
  background-color: var(--accent-primary-light);
  border-color: rgba(212, 20, 100, 0.1);
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.85rem;
}

.review-details {
  padding: 1rem;
  background-color: var(--bg-tertiary);
}

.review-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
  margin-bottom: 0.4rem;
}

.review-row span {
  color: var(--text-secondary);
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

/* Request Grid */
.request-modal {
  max-width: 600px;
}

.request-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 1rem;
  padding: 0.5rem 0;
}

.request-option {
  padding: 1.5rem 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  cursor: pointer;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-color);
  text-align: center;
}

.request-option .emoji {
  font-size: 2.25rem;
  transition: transform 0.2s;
}

.request-option:hover .emoji {
  transform: scale(1.15);
}

.request-option:hover {
  border-color: var(--accent-primary);
  box-shadow: 0 4px 15px rgba(212, 20, 100, 0.08);
}
</style>

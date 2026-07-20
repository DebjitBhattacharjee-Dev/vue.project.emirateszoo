// EPZR One - Unified Service Layer
// Supports two environments:
//   1. Frappe Server  : uses session cookie + CSRF token, real /api/resource/* calls
//   2. Local Dev      : falls back to localStorage mock data (no ERPNext needed)

// ---------------------------------------------------------------------------
// Frappe Boot Config (injected by www/epzr-one.py into window.__EPZR_CONFIG__)
// ---------------------------------------------------------------------------
const FRAPPE = (typeof window !== 'undefined' && window.__EPZR_CONFIG__) || null;
const IS_FRAPPE = !!(FRAPPE && FRAPPE.is_frappe);

// ---------------------------------------------------------------------------
// Storage helpers (mock database for local dev)
// ---------------------------------------------------------------------------
const STORAGE_KEYS = {
  MOCK_ATTENDANCE:  'epz_one_attendance_logs',
  MOCK_LEAVES:      'epz_one_leaves',
  MOCK_APPROVALS:   'epz_one_approvals',
  MOCK_LEADS:       'epz_one_crm_leads',
  MOCK_ZVC:         'epz_one_zvc_clinic',
  MOCK_BUTTERFLY:   'epz_one_butterfly_checklist',
  MOCK_EXEC_STATS:  'epz_one_executive_stats',
  MOCK_ANIMALS:     'epz_one_animals',
};

const DEFAULT_MOCK_DATA = {
  attendance: [
    { date: '2026-07-20', check_in: '08:11 AM', check_out: '', status: 'Present', working_time: '04h 42m', shift: '08:00 AM - 05:00 PM' },
    { date: '2026-07-19', check_in: '07:56 AM', check_out: '05:04 PM', status: 'Present', working_time: '09h 08m', shift: '08:00 AM - 05:00 PM' },
    { date: '2026-07-18', check_in: '08:24 AM', check_out: '05:00 PM', status: 'Late', working_time: '08h 36m', shift: '08:00 AM - 05:00 PM' },
    { date: '2026-07-17', check_in: '', check_out: '', status: 'Weekly Off', working_time: '0h 00m', shift: 'Rest Day' },
    { date: '2026-07-16', check_in: '08:02 AM', check_out: '05:12 PM', status: 'Present', working_time: '09h 10m', shift: '08:00 AM - 05:00 PM' },
    { date: '2026-07-15', check_in: '', check_out: '', status: 'Sick Leave', working_time: '0h 00m', shift: 'Sick Leave' },
  ],
  leaves: [
    { id: 'HR-LV-00231', type: 'Annual Leave', from_date: '2026-07-23', to_date: '2026-07-25', days: 3, status: 'Awaiting Manager', reason: 'Family visit', handover: 'Elena Rostova', workflow: ['Submitted', 'Pending Manager', 'Pending HR'] },
    { id: 'HR-LV-00210', type: 'Sick Leave', from_date: '2026-07-15', to_date: '2026-07-15', days: 1, status: 'Approved', reason: 'Fever check', handover: 'N/A', workflow: ['Submitted', 'Manager Approved', 'HR Validated', 'Completed'] },
  ],
  approvals: [
    { id: 'LV-APP-9982', type: 'Leave Request', ref_no: 'HR-LV-00240', requester: 'Harsh Kalia', department: 'IT', details: 'Annual Leave (4 days)', value: 'AED 0', date: '2026-07-20', age: '1 day', priority: 'Medium' },
    { id: 'PO-APP-4103', type: 'Purchase Order', ref_no: 'PO-2026-00412', requester: 'Aisha Al-Romaithi', department: 'Procurement', details: 'Zoo Feed Supplies (Meat & Greens)', value: 'AED 32,879', date: '2026-07-20', age: '2 days', priority: 'High', budgetImpact: 'IT Store: Over Budget by 8%' },
    { id: 'MR-APP-0931', type: 'Material Request', ref_no: 'MAT-MR-2026-00313', requester: 'Harsh Kalia', department: 'IT', details: 'CCTV Replacement items (4 Channel NVR)', value: 'AED 4,500', date: '2026-07-19', age: '2 days', priority: 'High', budgetImpact: 'Within Budget' },
    { id: 'EX-APP-1209', type: 'Expense Claim', ref_no: 'EXP-2026-081', requester: 'Jinesh Jain', department: 'Operations', details: 'Travel & Guest Handlers Dinner', value: 'AED 1,240', date: '2026-07-18', age: '3 days', priority: 'Low' },
  ],
  crmLeads: [
    { name: 'Abdallah Al-Mansoori', phone: '+971 50 123 4567', email: 'ab.al@outlook.com', source: 'WhatsApp Chat', package: 'VIP Zoo Explorer', status: 'Hot Lead', time: '10 mins ago' },
    { name: 'Sarah Jenkins', phone: '+971 56 987 6543', email: 'sarahj@gmail.com', source: 'Website Enquiry', package: 'Zoo Entry + Elephant Feed', status: 'Qualified Opportunity', time: '1 hour ago' },
    { name: 'John Higgins (Corporate)', phone: '+971 4 330 0000', email: 'jhiggins@epg.ae', source: 'Telephone Lead', package: 'Standard Room', status: 'New Lead', time: '2 hours ago' },
    { name: 'Aisha Al-Hassan', phone: '+971 54 444 3210', email: 'aisha.h@outlook.com', source: 'Meta Ad Messenger', package: 'Zoo Entry + Giraffe Feed', status: 'Unreachable', time: 'Yesterday' },
  ],
  zvcClinic: {
    appointments: [
      { id: 'ZVC-APP-201', customer: 'Fatima Al-Kamali', pet: 'Rex (German Shepherd)', doctor: 'Dr. Maria Thorne', treatment: 'Vaccination & Dental Scaling', status: 'Checked In', time: '02:30 PM' },
      { id: 'ZVC-APP-202', customer: 'Robert Carter', pet: 'Mimi (Persian Cat)', doctor: 'Dr. James Lee', treatment: 'Blood Panel Review', status: 'In Consultation', time: '01:15 PM' },
      { id: 'ZVC-APP-203', customer: 'Elena Rostova', pet: 'Coco (African Grey Parrot)', doctor: 'Dr. Maria Thorne', treatment: 'Beak Trimming', status: 'Scheduled', time: '03:45 PM' },
    ],
    inventory: [
      { item: 'Feline Leukemia Vaccine (FeLV)', stock: 8, threshold: 15, status: 'Critical Low' },
      { item: 'Canine Rabies Vaccine (Rabvac)', stock: 24, threshold: 20, status: 'Normal' },
      { item: 'Broad-Spectrum Antibiotic (Clavamox)', stock: 5, threshold: 10, status: 'Low Stock' },
    ],
    petHotel: { occupied: 14, total: 20 },
  },
  butterflyPark: [
    { time: '08:15 AM', parameter: 'Zone A Temperature', value: '28.4°C', target: '26°C - 30°C', status: 'Optimal', logged_by: 'Keeper Salim' },
    { time: '08:15 AM', parameter: 'Zone A Humidity', value: '78%', target: '75% - 85%', status: 'Optimal', logged_by: 'Keeper Salim' },
    { time: '08:30 AM', parameter: 'Air Curtain Functionality', value: 'Active', target: 'Must be active', status: 'Optimal', logged_by: 'Keeper Salim' },
  ],
  executiveStats: {
    kpis: { revenueYtd: 42450000, revenueBudgetYtd: 45780000, netProfit: 12890000, grossMargin: 64.2, occupancy: 78.4, totalExpenses: 29560000 },
    businessUnits: [
      { unit: 'Zoo Admissions', revenue: 18450000, budget: 19500000, visitors: 145000 },
      { unit: 'Resort Lodging', revenue: 12200000, budget: 11800000, visitors: 8200 },
      { unit: 'Food & Beverage', revenue: 6800000, budget: 8500000, visitors: 110000 },
      { unit: 'ZVC Veterinary Clinic', revenue: 3800000, budget: 4200000, visitors: 5400 },
      { unit: 'World Butterfly Park', revenue: 1200000, budget: 1780000, visitors: 22000 },
    ],
    dataQuality: [
      { module: 'CRM Opportunities', description: '420 Leads missing assigned Sales Rep mapping', severity: 'Warning' },
      { module: 'General Ledger', description: '3 unposted cash collections from POS counter', severity: 'Critical' },
      { module: 'HR System', description: '18 Shift Rosters missing cost-centre assignment', severity: 'Warning' },
    ],
    narratives: [
      'Zoo admissions revenue is AED 1.05M below budget YTD.',
      'Resort lodging has exceeded budget targets by 3.4% due to higher summer villa demand.',
      'Food & Beverage gross margins dropped to 52% (target: 65%) due to rising supply chain costs.',
      'ZVC clinic average ticket invoice increased to AED 704 (up 14% month-on-month).',
      'Two critical unposted cash collections require immediate bank reconciliations.',
    ],
  },
  animals: [
    { id: 'A001', name: 'Kibo', species: 'Giraffe', enclosure: 'Savanna Zone A', age: 7, weight_kg: 870, health_status: 'Healthy', last_vet_check: '2026-07-15', logs: [{ date: '2026-07-15', note: 'Routine check. Weight stable at 870kg. Good appetite.' }] },
    { id: 'A002', name: 'Nala', species: 'African Lion', enclosure: 'Pride Rock Exhibit', age: 5, weight_kg: 155, health_status: 'Under Treatment', last_vet_check: '2026-07-19', logs: [{ date: '2026-07-19', note: 'Started antibiotics for minor skin irritation on left flank.' }] },
    { id: 'A003', name: 'Babu', species: 'Asian Elephant', enclosure: 'Elephant Sanctuary', age: 14, weight_kg: 3200, health_status: 'Healthy', last_vet_check: '2026-07-12', logs: [{ date: '2026-07-12', note: 'Foot care session completed.' }] },
    { id: 'A004', name: 'Tango', species: 'Bengal Tiger', enclosure: 'Tiger Trail Zone', age: 6, weight_kg: 215, health_status: 'Healthy', last_vet_check: '2026-07-08', logs: [{ date: '2026-07-08', note: 'Annual rabies booster completed.' }] },
    { id: 'A005', name: 'Pebbles', species: 'Penguin', enclosure: 'Polar Circle Pool', age: 3, weight_kg: 4.1, health_status: 'Healthy', last_vet_check: '2026-07-17', logs: [{ date: '2026-07-17', note: 'Feeding adjusted to 300g of fresh mackerel.' }] },
  ],
};

const getDb = (key, defaultVal) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultVal;
  } catch { return defaultVal; }
};

const setDb = (key, data) => {
  try { localStorage.setItem(key, JSON.stringify(data)); } catch {}
};

// Initialize mock db on first load
if (typeof window !== 'undefined') {
  for (const [key, defaultVal] of Object.entries({
    [STORAGE_KEYS.MOCK_ATTENDANCE]:  DEFAULT_MOCK_DATA.attendance,
    [STORAGE_KEYS.MOCK_LEAVES]:      DEFAULT_MOCK_DATA.leaves,
    [STORAGE_KEYS.MOCK_APPROVALS]:   DEFAULT_MOCK_DATA.approvals,
    [STORAGE_KEYS.MOCK_LEADS]:       DEFAULT_MOCK_DATA.crmLeads,
    [STORAGE_KEYS.MOCK_ZVC]:         DEFAULT_MOCK_DATA.zvcClinic,
    [STORAGE_KEYS.MOCK_BUTTERFLY]:   DEFAULT_MOCK_DATA.butterflyPark,
    [STORAGE_KEYS.MOCK_EXEC_STATS]:  DEFAULT_MOCK_DATA.executiveStats,
    [STORAGE_KEYS.MOCK_ANIMALS]:     DEFAULT_MOCK_DATA.animals,
  })) {
    if (!localStorage.getItem(key)) setDb(key, defaultVal);
  }
}

// ---------------------------------------------------------------------------
// Frappe API Request Dispatcher
// ---------------------------------------------------------------------------
const frappeRequest = async (method, path, body = null) => {
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Frappe-CSRF-Token': FRAPPE?.csrf_token || '',
  };
  const options = { method, headers, credentials: 'include' };
  if (body && (method === 'POST' || method === 'PUT')) {
    options.body = JSON.stringify(body);
  }
  const response = await fetch(path, options);
  if (response.status === 403) throw new Error('Session expired — please refresh the page.');
  if (!response.ok) throw new Error(`API Error: ${response.statusText}`);
  return await response.json();
};

// ---------------------------------------------------------------------------
// Exported Service Object
// ---------------------------------------------------------------------------
export const erpnextService = {

  // Returns whether we are running inside a Frappe server
  isLive() { return IS_FRAPPE; },

  // Who is logged in (from Frappe or mock)
  getCurrentUser() {
    return FRAPPE?.user || 'abdallah@epzr.ae';
  },

  getFullName() {
    return FRAPPE?.full_name || 'Abdallah Al-Mansoori';
  },

  getUserRoles() {
    return FRAPPE?.user_roles || [];
  },

  // Settings page reads/writes (only used in local dev, hidden on Frappe)
  getConfig() {
    return {
      host: '', apiKey: '', apiSecret: '',
      useLive: IS_FRAPPE,
      isFrappe: IS_FRAPPE,
    };
  },

  saveConfig() { /* no-op on Frappe */ },

  async testConnection() {
    if (IS_FRAPPE) {
      const res = await frappeRequest('GET', '/api/method/frappe.auth.get_logged_user');
      return res.message;
    }
    throw new Error('Not on Frappe server');
  },

  // ------------------------------------------------------------------
  // 1. Employee HR
  // ------------------------------------------------------------------
  async getMyAttendance() {
    if (IS_FRAPPE) {
      try {
        const res = await frappeRequest('GET',
          '/api/resource/Attendance?fields=["attendance_date as date","status","in_time as check_in","out_time as check_out","working_hours as working_time"]&filters=[["employee_name","=","' + this.getFullName() + '"]]&limit=31&order_by=attendance_date desc'
        );
        return res.data;
      } catch (e) { console.warn('Live attendance fallback:', e.message); }
    }
    return getDb(STORAGE_KEYS.MOCK_ATTENDANCE, DEFAULT_MOCK_DATA.attendance);
  },

  async logCheckIn(checkInTime) {
    if (IS_FRAPPE) {
      try {
        await frappeRequest('POST', '/api/method/hrms.hr.doctype.employee_checkin.employee_checkin.add_log_based_on_employee_field', {
          employee_field_value: this.getCurrentUser(),
          timestamp: checkInTime,
          device_id: 'EPZR One Web',
          log_type: 'IN',
        });
      } catch (e) { console.warn('Live check-in failed, logging locally:', e.message); }
    }
    const logs = getDb(STORAGE_KEYS.MOCK_ATTENDANCE, DEFAULT_MOCK_DATA.attendance);
    const todayStr = new Date().toISOString().split('T')[0];
    const index = logs.findIndex(l => l.date === todayStr);
    if (index !== -1) {
      if (!logs[index].check_out) { logs[index].check_out = checkInTime; logs[index].working_time = '08h 15m'; }
    } else {
      logs.unshift({ date: todayStr, check_in: checkInTime, check_out: '', status: 'Present', working_time: '00h 01m', shift: '08:00 AM - 05:00 PM' });
    }
    setDb(STORAGE_KEYS.MOCK_ATTENDANCE, logs);
    return logs;
  },

  async getMyLeaves() {
    if (IS_FRAPPE) {
      try {
        const res = await frappeRequest('GET',
          '/api/resource/Leave Application?fields=["name as id","leave_type as type","from_date","to_date","total_leave_days as days","status","description as reason"]&filters=[["employee","=","' + this.getCurrentUser() + '"]]&limit=20&order_by=creation desc'
        );
        return res.data;
      } catch (e) { console.warn('Live leaves fallback:', e.message); }
    }
    return getDb(STORAGE_KEYS.MOCK_LEAVES, DEFAULT_MOCK_DATA.leaves);
  },

  async requestLeave(leaveData) {
    if (IS_FRAPPE) {
      try {
        const res = await frappeRequest('POST', '/api/resource/Leave Application', {
          doctype: 'Leave Application',
          employee: this.getCurrentUser(),
          leave_type: leaveData.type,
          from_date: leaveData.from_date,
          to_date: leaveData.to_date,
          description: leaveData.reason,
          leave_approver: leaveData.handover,
          half_day: 0,
        });
        return res.data;
      } catch (e) { console.error('Leave request failed:', e); throw e; }
    }
    const leaves = getDb(STORAGE_KEYS.MOCK_LEAVES, DEFAULT_MOCK_DATA.leaves);
    const newLeave = {
      id: `HR-LV-${Math.floor(10000 + Math.random() * 90000)}`,
      type: leaveData.type, from_date: leaveData.from_date, to_date: leaveData.to_date,
      days: leaveData.days, status: 'Awaiting Manager', reason: leaveData.reason,
      handover: leaveData.handover, workflow: ['Submitted', 'Pending Manager', 'Pending HR'],
    };
    leaves.unshift(newLeave);
    setDb(STORAGE_KEYS.MOCK_LEAVES, leaves);
    const approvals = getDb(STORAGE_KEYS.MOCK_APPROVALS, DEFAULT_MOCK_DATA.approvals);
    approvals.unshift({ id: `LV-APP-${Math.floor(1000 + Math.random() * 9000)}`, type: 'Leave Request', ref_no: newLeave.id, requester: this.getFullName(), department: 'Zoo Operations', details: `${newLeave.type} (${newLeave.days} days)`, value: 'AED 0', date: new Date().toISOString().split('T')[0], age: 'Just now', priority: 'Medium' });
    setDb(STORAGE_KEYS.MOCK_APPROVALS, approvals);
    return newLeave;
  },

  // ------------------------------------------------------------------
  // 2. Manager Approvals
  // ------------------------------------------------------------------
  async getApprovals() {
    if (IS_FRAPPE) {
      try {
        const res = await frappeRequest('GET',
          '/api/resource/Workflow Action?filters=[["status","=","Open"]]&fields=["name","reference_doctype","reference_name","creation","owner","next_state","workflow_state"]&limit=50'
        );
        return res.data.map(item => ({
          id: item.name, type: item.reference_doctype, ref_no: item.reference_name,
          requester: item.owner, department: 'Operations',
          details: `Pending: ${item.workflow_state} → ${item.next_state}`,
          value: 'AED 0', date: item.creation?.split(' ')[0], age: 'Open', priority: 'Medium',
        }));
      } catch (e) { console.warn('Live approvals fallback:', e.message); }
    }
    return getDb(STORAGE_KEYS.MOCK_APPROVALS, DEFAULT_MOCK_DATA.approvals);
  },

  async processApproval(approvalId, action) {
    if (IS_FRAPPE) {
      try {
        await frappeRequest('POST', '/api/method/frappe.model.workflow.apply_workflow_action', {
          doctype: 'Workflow Action', docname: approvalId,
          action: action === 'Approve' ? 'Approve' : 'Reject',
        });
      } catch (e) { console.warn('Live workflow action failed:', e.message); }
    }
    const approvals = getDb(STORAGE_KEYS.MOCK_APPROVALS, DEFAULT_MOCK_DATA.approvals);
    const index = approvals.findIndex(a => a.id === approvalId);
    if (index !== -1) {
      const removed = approvals.splice(index, 1)[0];
      setDb(STORAGE_KEYS.MOCK_APPROVALS, approvals);
      if (removed.type === 'Leave Request') {
        const leaves = getDb(STORAGE_KEYS.MOCK_LEAVES, DEFAULT_MOCK_DATA.leaves);
        const lIndex = leaves.findIndex(l => l.id === removed.ref_no);
        if (lIndex !== -1) {
          leaves[lIndex].status = action === 'Approve' ? 'Approved' : 'Rejected';
          setDb(STORAGE_KEYS.MOCK_LEAVES, leaves);
        }
      }
    }
    return true;
  },

  // ------------------------------------------------------------------
  // 3. CRM Leads
  // ------------------------------------------------------------------
  async getCrmLeads() {
    if (IS_FRAPPE) {
      try {
        const res = await frappeRequest('GET',
          '/api/resource/Lead?fields=["lead_name as name","email_id as email","mobile_no as phone","source","status","creation as time"]&limit=100&order_by=creation desc'
        );
        return res.data;
      } catch (e) { console.warn('Live CRM fallback:', e.message); }
    }
    return getDb(STORAGE_KEYS.MOCK_LEADS, DEFAULT_MOCK_DATA.crmLeads);
  },

  async addLead(leadData) {
    if (IS_FRAPPE) {
      try {
        const res = await frappeRequest('POST', '/api/resource/Lead', {
          doctype: 'Lead', lead_name: leadData.name,
          email_id: leadData.email, mobile_no: leadData.phone,
          source: leadData.source, status: 'New',
          notes: leadData.package,
        });
        return res.data;
      } catch (e) { console.error('Lead creation failed:', e); throw e; }
    }
    const leads = getDb(STORAGE_KEYS.MOCK_LEADS, DEFAULT_MOCK_DATA.crmLeads);
    const newLead = { name: leadData.name, phone: leadData.phone, email: leadData.email, source: leadData.source, package: leadData.package || 'Custom Package', status: 'New Lead', time: 'Just now' };
    leads.unshift(newLead);
    setDb(STORAGE_KEYS.MOCK_LEADS, leads);
    return newLead;
  },

  // ------------------------------------------------------------------
  // 4. ZVC Veterinary
  // ------------------------------------------------------------------
  async getZvcClinic() {
    return getDb(STORAGE_KEYS.MOCK_ZVC, DEFAULT_MOCK_DATA.zvcClinic);
  },

  async registerZvcAppointment(apptData) {
    const db = getDb(STORAGE_KEYS.MOCK_ZVC, DEFAULT_MOCK_DATA.zvcClinic);
    db.appointments.push({ id: `ZVC-APP-${Math.floor(200 + Math.random() * 900)}`, customer: apptData.customer, pet: apptData.pet, doctor: apptData.doctor, treatment: apptData.treatment, status: 'Scheduled', time: apptData.time || '04:00 PM' });
    setDb(STORAGE_KEYS.MOCK_ZVC, db);
    return db;
  },

  async checkInZvcPet(appointmentId) {
    const db = getDb(STORAGE_KEYS.MOCK_ZVC, DEFAULT_MOCK_DATA.zvcClinic);
    const index = db.appointments.findIndex(a => a.id === appointmentId);
    if (index !== -1) { db.appointments[index].status = 'Checked In'; setDb(STORAGE_KEYS.MOCK_ZVC, db); return db; }
    throw new Error('Appointment not found');
  },

  // ------------------------------------------------------------------
  // 5. Butterfly Park
  // ------------------------------------------------------------------
  async getButterflyChecks() {
    return getDb(STORAGE_KEYS.MOCK_BUTTERFLY, DEFAULT_MOCK_DATA.butterflyPark);
  },

  async submitButterflyCheck(checkData) {
    const checks = getDb(STORAGE_KEYS.MOCK_BUTTERFLY, DEFAULT_MOCK_DATA.butterflyPark);
    checks.unshift({ time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), parameter: checkData.parameter, value: checkData.value, target: checkData.target || 'Pass', status: checkData.status || 'Optimal', logged_by: checkData.logged_by || this.getFullName() });
    setDb(STORAGE_KEYS.MOCK_BUTTERFLY, checks);
    return checks;
  },

  // ------------------------------------------------------------------
  // 6. Executive Dashboard
  // ------------------------------------------------------------------
  async getExecutiveStats() {
    return getDb(STORAGE_KEYS.MOCK_EXEC_STATS, DEFAULT_MOCK_DATA.executiveStats);
  },

  // ------------------------------------------------------------------
  // 7. Animal Care
  // ------------------------------------------------------------------
  async getAnimals() {
    return getDb(STORAGE_KEYS.MOCK_ANIMALS, DEFAULT_MOCK_DATA.animals);
  },

  async addAnimalLog(animalId, logText) {
    const animals = getDb(STORAGE_KEYS.MOCK_ANIMALS, DEFAULT_MOCK_DATA.animals);
    const index = animals.findIndex(a => a.id === animalId);
    if (index !== -1) {
      animals[index].logs = animals[index].logs || [];
      animals[index].logs.unshift({ date: new Date().toISOString().split('T')[0], note: logText });
      setDb(STORAGE_KEYS.MOCK_ANIMALS, animals);
      return animals[index];
    }
    throw new Error('Animal not found');
  },

  async updateAnimalHealth(animalId, newStatus) {
    const animals = getDb(STORAGE_KEYS.MOCK_ANIMALS, DEFAULT_MOCK_DATA.animals);
    const index = animals.findIndex(a => a.id === animalId);
    if (index !== -1) {
      animals[index].health_status = newStatus;
      setDb(STORAGE_KEYS.MOCK_ANIMALS, animals);
      return animals[index];
    }
    throw new Error('Animal not found');
  },
};

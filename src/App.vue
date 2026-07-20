<template>
  <div class="dashboard-container" :class="[currentTheme === 'light' ? 'theme-light' : '']" :data-theme="currentTheme">
    <!-- Desktop Sidebar (Hidden on mobile) -->
    <aside class="sidebar glass-panel" :class="{ 'collapsed': isSidebarCollapsed }">
      <!-- EPZR Branding -->
      <div class="brand-container">
        <!-- Full logo when sidebar is expanded -->
        <img 
          v-if="!isSidebarCollapsed"
          src="./assets/epzr-logo.png" 
          alt="Emirates Park Zoo Logo" 
          class="brand-logo-img"
        />
        <!-- Icon-only crop when sidebar is collapsed -->
        <img 
          v-else
          src="./assets/epzr-logo.png" 
          alt="Emirates Park Zoo" 
          class="brand-logo-icon"
        />
      </div>

      <!-- Navigation links dynamically based on role -->
      <nav class="nav-links">
        <a 
          v-for="item in activeNavItems" 
          :key="item.view"
          href="#"
          class="nav-link"
          :class="{ active: currentView === item.view }"
          @click.prevent="currentView = item.view"
        >
          <component :is="item.icon" class="nav-icon" size="20" />
          <span class="nav-label" v-if="!isSidebarCollapsed">{{ item.label }}</span>
        </a>
      </nav>

      <!-- Sidebar Connection Status Info -->
      <div class="sidebar-footer">
        <div class="connection-status" :class="{ 'live': isLive }" v-if="!isSidebarCollapsed">
          <div class="indicator-dot"></div>
          <div>
            <div class="status-title font-semibold">{{ isLive ? 'ERPNext Live' : 'Sandbox Active' }}</div>
            <div class="status-desc text-xs text-muted">{{ isLive ? 'Live API connected' : 'Mocking MariaDB' }}</div>
          </div>
        </div>
        <div class="user-profile">
          <span class="avatar">AJ</span>
          <div class="user-meta" v-if="!isSidebarCollapsed">
            <span class="user-name font-semibold">{{ currentPersonaName }}</span>
            <span class="user-role text-xs text-muted">{{ currentPersonaRole }}</span>
          </div>
        </div>
      </div>
    </aside>

    <!-- Main Workspace Frame -->
    <main class="main-content">
      <!-- Sticky Top Header -->
      <header class="top-header glass-panel">
        <div class="header-left">
          <!-- Role selector switcher for demo testing -->
          <div class="persona-switcher">
            <label class="text-xs text-muted font-bold block mb-1 uppercase">Switch Portal Persona:</label>
            <select v-model="activeRole" class="form-control role-select" @change="handleRoleChange">
              <option value="employee">Employee (My EPZR)</option>
              <option value="manager">Manager (Manager Hub)</option>
              <option value="crm">CRM Agent (Sales POS)</option>
              <option value="zvc">Veterinarian (ZVC Clinic)</option>
              <option value="butterfly">Butterfly Operator (Checks)</option>
              <option value="executive">Group CEO (Executive)</option>
            </select>
          </div>
        </div>

        <div class="header-right">
          <!-- Notifications popup -->
          <div class="notifications-wrapper" @click="toggleNotifications">
            <button class="header-btn" :class="{ 'has-badge': notifications.length > 0 }">
              <BellIcon size="20" />
            </button>
            <div v-if="showNotifications" class="notifications-dropdown glass-panel animate-slide-up">
              <div class="dropdown-header">
                <span class="font-semibold text-sm">Operation Logs</span>
                <span class="text-xs text-gradient font-bold cursor-pointer" @click="clearNotifications">Clear All</span>
              </div>
              <div class="dropdown-body">
                <div v-for="(n, idx) in notifications" :key="idx" class="notification-item">
                  <div class="notif-bullet" :class="n.type"></div>
                  <div>
                    <p class="notif-text text-xs font-semibold">{{ n.message }}</p>
                    <span class="notif-time text-xs text-muted">{{ n.time }}</span>
                  </div>
                </div>
                <div v-if="notifications.length === 0" class="notif-empty text-center text-muted py-6">
                  No active logs.
                </div>
              </div>
            </div>
          </div>

          <!-- Quick setting launcher link -->
          <div class="header-settings-link" @click="currentView = 'settings'">
            <SettingsIcon size="20" class="header-icon text-muted cursor-pointer" />
          </div>
        </div>
      </header>

      <!-- View Component Host -->
      <div class="view-host">
        <component :is="activeComponent" />
      </div>

      <!-- Mobile Floating New Request Button (Only visible on mobile) -->
      <div class="mobile-floating-actions" v-if="isMobile">
        <button class="btn-floating" @click="openMobileRequest">
          <PlusIcon size="24" />
        </button>
      </div>

      <!-- Mobile Bottom PWA Nav (Only visible on mobile) -->
      <nav class="mobile-bottom-nav" v-if="isMobile">
        <a 
          v-for="item in mobileNavItems" 
          :key="item.view" 
          href="#"
          class="mobile-nav-link"
          :class="{ active: currentView === item.view }"
          @click.prevent="currentView = item.view"
        >
          <component :is="item.icon" size="20" />
          <span class="label text-xs font-semibold">{{ item.label }}</span>
        </a>
      </nav>
    </main>
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue';
import { erpnextService } from './services/erpnext';

// Personas Views
import MyEpzr from './components/MyEpzr.vue';
import ManagerHub from './components/ManagerHub.vue';
import CrmHappiness from './components/CrmHappiness.vue';
import ZvcClinic from './components/ZvcClinic.vue';
import ButterflyPark from './components/ButterflyPark.vue';
import ExecutiveDashboard from './components/ExecutiveDashboard.vue';
import Settings from './components/Settings.vue';

// Older pages in case fallback is needed
import Overview from './components/Overview.vue';
import ResortBookings from './components/ResortBookings.vue';
import Ticketing from './components/Ticketing.vue';
import AnimalCare from './components/AnimalCare.vue';

import { 
  Users as UsersIcon,
  LayoutDashboard as DashboardIcon,
  BedDouble as ResortIcon,
  Ticket as TicketIcon,
  Activity as CareIcon,
  Sliders as SettingsIcon,
  Bell as BellIcon,
  Home as HomeIcon,
  Plus as PlusIcon,
  Inbox as InboxIcon,
  Menu as MenuIcon
} from 'lucide-vue-next';

export default {
  name: 'App',
  components: {
    SettingsIcon,
    BellIcon,
    PlusIcon
  },
  setup() {
    const activeRole = ref('employee'); // active persona selector
    const currentView = ref('home'); // active navigation view
    const currentTheme = ref('dark'); // theme mode
    const isSidebarCollapsed = ref(false);
    const isMobile = ref(false);

    const showNotifications = ref(false);
    const notifications = ref([
      { type: 'success', message: 'Connected to local sandbox MariaDB', time: '1 min ago' },
      { type: 'warning', message: 'Kibo (Giraffe) feed checkup due', time: '15 mins ago' },
      { type: 'info', message: '5 chalets booked for tomorrow check-ins', time: '2 hours ago' }
    ]);

    // Handle role/persona swaps, redirecting to the persona default homepage
    const handleRoleChange = () => {
      currentView.value = 'home';
      showNotifications.value = false;
      
      // Push context updates
      const name = currentPersonaName.value;
      notifications.value.unshift({
        type: 'info',
        message: `Swapped portal experience to: ${name}`,
        time: 'Just now'
      });
    };

    const currentPersonaName = computed(() => {
      switch (activeRole.value) {
        case 'employee': return 'Abdallah Al-Mansoori';
        case 'manager': return 'Jinesh Jain';
        case 'crm': return 'Sarah Jenkins';
        case 'zvc': return 'Dr. Maria Thorne';
        case 'butterfly': return 'Keeper Salim';
        case 'executive': return 'Harsh Kalia (Group CEO)';
        default: return 'User';
      }
    });

    const currentPersonaRole = computed(() => {
      switch (activeRole.value) {
        case 'employee': return 'IT Coordinator';
        case 'manager': return 'Operations Manager';
        case 'crm': return 'Sales Agent';
        case 'zvc': return 'Senior Veterinarian';
        case 'butterfly': return 'Butterfly Botanist';
        case 'executive': return 'Group Chief Executive';
        default: return 'Administrator';
      }
    });

    // Navigation lists configured according to active persona
    const activeNavItems = computed(() => {
      const settingsItem = { view: 'settings', label: 'Settings & Sync', icon: SettingsIcon };
      
      switch (activeRole.value) {
        case 'employee':
          return [
            { view: 'home', label: 'My EPZR', icon: HomeIcon },
            { view: 'requests', label: 'Requests Hub', icon: InboxIcon },
            { view: 'old_overview', label: 'Zoo Overview', icon: DashboardIcon },
            settingsItem
          ];
        case 'manager':
          return [
            { view: 'home', label: 'Manager Hub', icon: HomeIcon },
            { view: 'old_resort', label: 'Resort Bookings', icon: ResortIcon },
            { view: 'old_overview', label: 'Zoo Overview', icon: DashboardIcon },
            settingsItem
          ];
        case 'crm':
          return [
            { view: 'home', label: 'CRM Leads', icon: HomeIcon },
            { view: 'old_ticketing', label: 'POS Admissions', icon: TicketIcon },
            settingsItem
          ];
        case 'zvc':
          return [
            { view: 'home', label: 'ZVC Clinic', icon: HomeIcon },
            { view: 'old_animals', label: 'Zoo Animal Desk', icon: CareIcon },
            settingsItem
          ];
        case 'butterfly':
          return [
            { view: 'home', label: 'Butterfly checks', icon: CareIcon },
            { view: 'old_animals', label: 'Zoo Animal Desk', icon: CareIcon },
            settingsItem
          ];
        case 'executive':
          return [
            { view: 'home', label: 'CEO Dashboard', icon: HomeIcon },
            { view: 'old_overview', label: 'Zoo Dashboard', icon: DashboardIcon },
            { view: 'old_resort', label: 'Resort lodging', icon: ResortIcon },
            settingsItem
          ];
        default:
          return [
            { view: 'home', label: 'My EPZR', icon: HomeIcon },
            settingsItem
          ];
      }
    });

    // Mobile Navbar Items (Standard bottom 5 items rule)
    const mobileNavItems = computed(() => {
      return [
        { view: 'home', label: 'Home', icon: HomeIcon },
        { view: 'requests', label: 'Work', icon: InboxIcon },
        { view: 'notifications', label: 'Inbox', icon: BellIcon },
        { view: 'settings', label: 'More', icon: SettingsIcon }
      ];
    });

    // Resolve component to mount in workspace view-host
    const activeComponent = computed(() => {
      if (currentView.value === 'settings') return Settings;
      
      // Fallback handlers for older views
      if (currentView.value === 'old_overview') return Overview;
      if (currentView.value === 'old_resort') return ResortBookings;
      if (currentView.value === 'old_ticketing') return Ticketing;
      if (currentView.value === 'old_animals') return AnimalCare;
      
      // Employee category special tabs
      if (currentView.value === 'requests') return MyEpzr; 

      // Main homepage mapping based on active persona
      switch (activeRole.value) {
        case 'employee': return MyEpzr;
        case 'manager': return ManagerHub;
        case 'crm': return CrmHappiness;
        case 'zvc': return ZvcClinic;
        case 'butterfly': return ButterflyPark;
        case 'executive': return ExecutiveDashboard;
        default: return MyEpzr;
      }
    });

    const isLive = computed(() => erpnextService.isLive());

    const navigateTo = (viewName) => {
      currentView.value = viewName;
    };

    const toggleNotifications = () => {
      showNotifications.value = !showNotifications.value;
    };

    const clearNotifications = () => {
      notifications.value = [];
    };

    const openMobileRequest = () => {
      // Switches view to Employee where they can trigger New Request Modals directly
      activeRole.value = 'employee';
      currentView.value = 'home';
      alert("Redirected to Employee HR Hub. Click 'Submit Request' in quick actions!");
    };

    onMounted(() => {
      // Sync theme preference
      const savedTheme = localStorage.getItem('epz_dashboard_theme') || 'dark';
      currentTheme.value = savedTheme;
      document.documentElement.setAttribute('data-theme', savedTheme);

      // Handle screen size changes for responsiveness
      const checkScreen = () => {
        isMobile.value = window.innerWidth < 768;
        isSidebarCollapsed.value = window.innerWidth < 1024;
      };
      
      window.addEventListener('resize', checkScreen);
      checkScreen();
    });

    return {
      activeRole,
      currentView,
      currentTheme,
      isSidebarCollapsed,
      isMobile,
      notifications,
      showNotifications,
      currentPersonaName,
      currentPersonaRole,
      activeNavItems,
      mobileNavItems,
      activeComponent,
      isLive,
      handleRoleChange,
      navigateTo,
      toggleNotifications,
      clearNotifications,
      openMobileRequest
    };
  }
};
</script>

<style>
/* App layout containers */
.sidebar {
  width: 250px;
  height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 1.5rem 1rem;
  border-radius: 0;
  border-top: none;
  border-bottom: none;
  border-left: none;
  position: relative;
  z-index: 10;
  flex-shrink: 0;
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  background-color: var(--bg-secondary);
}

.sidebar.collapsed {
  width: 70px;
  padding: 1.5rem 0.5rem;
}

.brand-container {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 2rem;
  padding: 0 0.5rem;
  overflow: hidden;
}

.brand-logo-img {
  width: 100%;
  max-width: 160px;
  height: auto;
  object-fit: contain;
  transition: opacity 0.2s ease;
}

.brand-logo-icon {
  width: 40px;
  height: 40px;
  object-fit: cover;
  object-position: left top;
  border-radius: 6px;
}

/* Nav links sidebar links styling */
.nav-links {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  flex: 1;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.7rem 0.85rem;
  border-radius: var(--radius-button);
  color: var(--text-secondary);
  text-decoration: none;
  font-weight: 600;
  font-size: 0.9rem;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.sidebar.collapsed .nav-link {
  justify-content: center;
  padding: 0.7rem 0;
}

.nav-link:hover {
  background-color: var(--bg-tertiary);
  color: var(--text-primary);
}

.nav-link.active {
  background-color: var(--accent-primary-light);
  color: var(--accent-primary);
  border-left: 3px solid var(--accent-primary);
  border-radius: 0 var(--radius-button) var(--radius-button) 0;
}

/* Sidebar connection status footer widgets */
.sidebar-footer {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  border-top: 1px solid var(--border-color);
  padding-top: 1rem;
}

.connection-status {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0.75rem;
  background-color: var(--status-warning-bg);
  border-radius: 8px;
  color: var(--status-warning);
}

.connection-status.live {
  background-color: var(--status-success-bg);
  color: var(--status-success);
}

.indicator-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: currentColor;
  animation: pulse-glow 1.5s infinite;
}

.status-title {
  font-size: 0.75rem;
  line-height: 1.2;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0 0.5rem;
}

.user-profile .avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--accent-primary-light);
  color: var(--accent-primary);
  font-weight: 700;
  font-size: 0.85rem;
  border: 1px solid var(--accent-primary);
}

.user-meta {
  display: flex;
  flex-direction: column;
  white-space: nowrap;
}

.user-name {
  font-size: 0.8rem;
  color: var(--text-primary);
}

/* Sticky top header styling */
.top-header {
  height: 70px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 1.5rem;
  border-radius: 0;
  border-top: none;
  border-left: none;
  border-right: none;
  flex-shrink: 0;
  z-index: 5;
}

.role-select {
  padding: 0.4rem 0.75rem;
  font-size: 0.8rem;
  background-color: var(--bg-tertiary);
  color: var(--text-primary);
  font-weight: 600;
  border-color: var(--border-color);
  min-width: 180px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.header-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.header-btn:hover {
  background-color: var(--bg-tertiary);
  color: var(--text-primary);
}

.header-btn.has-badge::after {
  content: '';
  position: absolute;
  top: 5px;
  right: 5px;
  width: 6px;
  height: 6px;
  background-color: var(--status-danger);
  border: 1.5px solid var(--bg-secondary);
  border-radius: 50%;
}

.header-settings-link {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  border-radius: 8px;
}

.header-settings-link:hover {
  background-color: var(--bg-tertiary);
}

.user-widget {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
}

.header-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
  color: white;
  font-size: 0.85rem;
}

.header-user-name {
  font-size: 0.85rem;
}

/* Notifications dropdown */
.notifications-wrapper {
  position: relative;
}

.notifications-dropdown {
  position: absolute;
  right: -50px;
  top: calc(100% + 10px);
  width: 280px;
  padding: 1rem;
  z-index: 100;
}

.dropdown-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--border-color);
  margin-bottom: 0.75rem;
}

.dropdown-body {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-height: 220px;
  overflow-y: auto;
}

.notification-item {
  display: flex;
  gap: 0.75rem;
}

.notif-bullet {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-top: 4px;
  flex-shrink: 0;
}

.notif-bullet.success { background-color: var(--status-success); }
.notif-bullet.warning { background-color: var(--status-warning); }
.notif-bullet.info { background-color: var(--status-info); }

.notif-time {
  font-size: 0.7rem;
}

/* Mobile responsive layout overrides */
@media (max-width: 767px) {
  .sidebar {
    display: none !important;
  }
  
  .top-header {
    padding: 0 1rem;
  }
  
  .my-epzr-view, .manager-hub-view, .crm-view, .zvc-view, .butterfly-view, .executive-view {
    padding: 1rem !important;
    padding-bottom: 90px !important; /* Spacing for bottom nav */
  }

  /* PWA bottom navbar styles */
  .mobile-bottom-nav {
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100vw;
    height: 60px;
    background-color: var(--bg-secondary);
    border-top: 1px solid var(--border-color);
    display: flex;
    justify-content: space-around;
    align-items: center;
    z-index: 99;
    box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.05);
  }

  .mobile-nav-link {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: var(--text-secondary);
    text-decoration: none;
    flex: 1;
    height: 100%;
    gap: 0.2rem;
  }

  .mobile-nav-link.active {
    color: var(--accent-primary);
  }

  /* Mobile floating requests button */
  .mobile-floating-actions {
    position: fixed;
    bottom: 45px;
    left: calc(50% - 24px);
    z-index: 100;
  }

  .btn-floating {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--accent-primary), var(--accent-primary-hover));
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 3px solid var(--bg-secondary);
    box-shadow: 0 4px 15px rgba(212, 20, 100, 0.3);
    cursor: pointer;
    outline: none;
    transition: transform 0.2s;
  }

  .btn-floating:active {
    transform: scale(0.9);
  }
}
</style>

<template>
  <div class="ticketing-view">
    <!-- Header -->
    <div class="view-header">
      <div>
        <h1 class="text-gradient">Ticketing & POS</h1>
        <p class="text-muted">Zoo admission packages, animal feeding passes, and event ticketing</p>
      </div>
      <div class="header-stats text-sm font-semibold">
        Today's Sales: <span class="text-gradient font-bold text-lg">AED {{ dailyTotal.toLocaleString() }}</span>
      </div>
    </div>

    <!-- POS Layout: Products Grid + Cart Side Panel -->
    <div class="pos-container">
      <!-- Left: Ticket Packages -->
      <div class="packages-section">
        <h3 class="section-title">Admissions & Packages</h3>
        <div class="products-grid">
          <div 
            v-for="p in packages" 
            :key="p.id" 
            class="glass-card product-card" 
            @click="addToCart(p)"
          >
            <div class="product-badge" v-if="p.popular">POPULAR</div>
            <div class="product-icon-wrapper" :class="p.colorClass">
              <component :is="p.icon" size="24" />
            </div>
            <div class="product-info">
              <h4 class="product-name">{{ p.name }}</h4>
              <p class="product-desc text-muted">{{ p.description }}</p>
              <div class="product-price-row">
                <span class="price">AED {{ p.price }}</span>
                <span class="add-indicator"><PlusIcon size="14" /> Add</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent Transactions -->
        <div class="glass-panel transactions-panel">
          <h3 class="panel-title">Recent Admissions Invoices</h3>
          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>Ticket Invoice</th>
                  <th>Visitor</th>
                  <th>Ticket Package</th>
                  <th>Qty</th>
                  <th>Total Amount</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="t in ticketSales" :key="t.name">
                  <td class="id-cell font-mono">{{ t.name }}</td>
                  <td>{{ t.visitor_name }}</td>
                  <td>{{ t.ticket_type }}</td>
                  <td>{{ t.quantity }}</td>
                  <td class="font-semibold">AED {{ t.total_amount }}</td>
                  <td class="text-xs">{{ t.date }}</td>
                  <td>
                    <span class="badge badge-success">{{ t.status }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Right: POS Cart -->
      <div class="glass-panel cart-section">
        <h3 class="cart-title">Admissions Counter</h3>
        
        <div class="form-group">
          <label>Visitor Name / Reference</label>
          <input 
            type="text" 
            v-model="visitorName" 
            class="form-control" 
            placeholder="Walk-in Guest / Group Name" 
          />
        </div>

        <div class="cart-items">
          <div v-if="cart.length === 0" class="empty-cart text-center text-muted">
            <TicketIcon size="48" class="empty-icon text-muted" />
            <p>Ticket counter is empty</p>
            <p class="text-xs">Click packages on the left to add</p>
          </div>
          
          <div v-else class="cart-item" v-for="item in cart" :key="item.id">
            <div class="cart-item-info">
              <span class="item-name font-semibold">{{ item.name }}</span>
              <span class="item-price text-muted">AED {{ item.price }} each</span>
            </div>
            <div class="cart-item-qty">
              <button class="qty-btn" @click="decrementQty(item)">-</button>
              <span class="qty-val font-semibold">{{ item.quantity }}</span>
              <button class="qty-btn" @click="incrementQty(item)">+</button>
            </div>
            <span class="item-total font-semibold">AED {{ item.price * item.quantity }}</span>
          </div>
        </div>

        <div class="cart-summary" v-if="cart.length > 0">
          <div class="summary-row">
            <span>Subtotal</span>
            <span>AED {{ cartSubtotal }}</span>
          </div>
          <div class="summary-row">
            <span>Tax (5% VAT)</span>
            <span>AED {{ (cartSubtotal * 0.05).toFixed(2) }}</span>
          </div>
          <hr class="summary-divider" />
          <div class="summary-row total">
            <span>Grand Total</span>
            <span class="text-gradient">AED {{ cartTotal }}</span>
          </div>

          <div v-if="successMsg" class="success-banner">
            {{ successMsg }}
          </div>
          <div v-if="error" class="error-banner">
            {{ error }}
          </div>

          <button 
            class="btn btn-accent w-full justify-center" 
            @click="checkout" 
            :disabled="checkoutLoading"
          >
            {{ checkoutLoading ? 'Syncing with ERPNext...' : 'Confirm admission' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue';
import { erpnextService } from '../services/erpnext';
import { 
  Ticket as TicketIcon, 
  Plus as PlusIcon, 
  Sparkles as SparklesIcon,
  Compass as CompassIcon,
  Apple as AppleIcon
} from 'lucide-vue-next';

export default {
  name: 'Ticketing',
  components: {
    TicketIcon,
    PlusIcon
  },
  setup() {
    const ticketSales = ref([]);
    const visitorName = ref('Walk-in Guest');
    const cart = ref([]);
    const checkoutLoading = ref(false);
    const successMsg = ref('');
    const error = ref('');

    const packages = [
      {
        id: 'PKG-01',
        name: 'General Admission',
        description: 'Standard Zoo entry tickets including Bird and Reptile educational shows.',
        price: 90,
        icon: TicketIcon,
        colorClass: 'pkg-standard'
      },
      {
        id: 'PKG-02',
        name: 'Zoo Entry + Giraffe Feed',
        description: 'Admission ticket bundled with standard Giraffe feeding experience cups.',
        price: 130,
        icon: CompassIcon,
        colorClass: 'pkg-giraffe',
        popular: true
      },
      {
        id: 'PKG-03',
        name: 'Zoo Entry + Elephant Feed',
        description: 'Admission ticket bundled with standard Asian Elephant feeding fruit basket.',
        price: 120,
        icon: AppleIcon,
        colorClass: 'pkg-elephant'
      },
      {
        id: 'PKG-04',
        name: 'VIP Zoo Explorer',
        description: 'Exclusive private guided tour, VIP bird show seating, animal feed voucher.',
        price: 180,
        icon: SparklesIcon,
        colorClass: 'pkg-vip'
      }
    ];

    const loadSales = async () => {
      try {
        ticketSales.value = await erpnextService.getTickets();
      } catch (err) {
        console.error("Failed to load ticket sales:", err);
      }
    };

    const addToCart = (product) => {
      const existing = cart.value.find(item => item.id === product.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        cart.value.push({ ...product, quantity: 1 });
      }
      successMsg.value = '';
      error.value = '';
    };

    const incrementQty = (item) => {
      item.quantity += 1;
    };

    const decrementQty = (item) => {
      item.quantity -= 1;
      if (item.quantity <= 0) {
        cart.value = cart.value.filter(i => i.id !== item.id);
      }
    };

    const cartSubtotal = computed(() => {
      return cart.value.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    });

    const cartTotal = computed(() => {
      return (cartSubtotal.value * 1.05).toFixed(2);
    });

    const dailyTotal = computed(() => {
      const todayStr = new Date().toISOString().split('T')[0];
      return ticketSales.value
        .filter(t => t.date === todayStr)
        .reduce((sum, t) => sum + parseFloat(t.total_amount), 0);
    });

    const checkout = async () => {
      checkoutLoading.value = true;
      error.value = '';
      successMsg.value = '';
      
      try {
        // Handle checkout items sequentially
        for (const item of cart.value) {
          const itemTotal = parseFloat((item.price * item.quantity * 1.05).toFixed(2));
          const ticketData = {
            visitor_name: visitorName.value || 'Walk-in Guest',
            ticket_type: item.name,
            quantity: item.quantity,
            date: new Date().toISOString().split('T')[0],
            total_amount: itemTotal
          };

          const result = await erpnextService.sellTicket(ticketData);
          ticketSales.value.unshift(result);
        }

        successMsg.value = `Tickets generated successfully!`;
        cart.value = [];
        visitorName.value = 'Walk-in Guest';
      } catch (err) {
        error.value = err.message || "Failed to submit ticket purchase order to ERPNext.";
      } finally {
        checkoutLoading.value = false;
      }
    };

    onMounted(() => {
      loadSales();
    });

    return {
      packages,
      ticketSales,
      visitorName,
      cart,
      checkoutLoading,
      successMsg,
      error,
      addToCart,
      incrementQty,
      decrementQty,
      cartSubtotal,
      cartTotal,
      dailyTotal,
      checkout
    };
  }
};
</script>

<style scoped>
.ticketing-view {
  padding: 2rem;
}

.view-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.pos-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

@media (min-width: 1024px) {
  .pos-container {
    display: flex;
    flex-direction: row;
    align-items: flex-start;
  }
}

.packages-section {
  flex: 1.3;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.section-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
}

.product-card {
  display: flex;
  flex-direction: column;
  padding: 1.25rem;
  cursor: pointer;
  position: relative;
  transition: transform 0.2s, border-color 0.2s;
  user-select: none;
}

.product-badge {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  font-size: 0.65rem;
  font-weight: 700;
  background-color: var(--accent-gold);
  color: #0f291e;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
}

.product-icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 10px;
  margin-bottom: 1rem;
}

.pkg-standard { background-color: rgba(49, 151, 149, 0.12); color: var(--accent-green); }
.pkg-giraffe { background-color: rgba(236, 201, 75, 0.12); color: var(--accent-gold); }
.pkg-elephant { background-color: rgba(49, 130, 206, 0.12); color: var(--status-info); }
.pkg-vip { background-color: rgba(229, 62, 62, 0.12); color: var(--status-error); }

.product-name {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.product-desc {
  font-size: 0.75rem;
  margin-bottom: 1rem;
  line-height: 1.4;
  height: 42px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.product-price-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
}

.product-price-row .price {
  font-size: 1.1rem;
  font-weight: 700;
}

.add-indicator {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-muted);
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
}

.product-card:hover .add-indicator {
  color: var(--accent-green);
}

.transactions-panel {
  padding: 1.5rem;
}

.panel-title {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 1rem;
}

/* Cart sidebar styling */
.cart-section {
  flex: 0.7;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  position: sticky;
  top: 1.5rem;
  min-height: 480px;
}

.cart-title {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 1.25rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--border-color);
}

.cart-items {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  overflow-y: auto;
  margin-bottom: 1.5rem;
  max-height: 280px;
}

.empty-cart {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  font-size: 0.85rem;
}

.empty-icon {
  opacity: 0.4;
  margin-bottom: 0.75rem;
}

.cart-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem;
  background-color: var(--bg-tertiary);
  border-radius: 8px;
  border: 1px solid var(--border-color);
  font-size: 0.85rem;
}

.cart-item-info {
  display: flex;
  flex-direction: column;
  width: 40%;
}

.item-name {
  color: var(--text-primary);
  font-size: 0.85rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-price {
  font-size: 0.7rem;
}

.cart-item-qty {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.qty-btn {
  width: 22px;
  height: 22px;
  border-radius: 4px;
  border: 1px solid var(--border-color);
  background-color: var(--bg-secondary);
  color: var(--text-primary);
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.qty-btn:hover {
  background-color: var(--border-color);
}

.qty-val {
  min-width: 14px;
  text-align: center;
}

.item-total {
  text-align: right;
  width: 25%;
}

.cart-summary {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-size: 0.85rem;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  color: var(--text-secondary);
}

.summary-row.total {
  color: var(--text-primary);
  font-size: 1.1rem;
  font-weight: 700;
  margin-top: 0.25rem;
}

.summary-divider {
  border: none;
  border-bottom: 1px dashed var(--border-color);
  margin: 0.25rem 0;
}

.w-full { width: 100%; }

.success-banner {
  padding: 0.5rem;
  background-color: var(--status-success-bg);
  border: 1px solid var(--status-success);
  color: var(--status-success);
  border-radius: 6px;
  font-size: 0.75rem;
  margin-bottom: 0.75rem;
  text-align: center;
}

.error-banner {
  padding: 0.5rem;
  background-color: var(--status-error-bg);
  border: 1px solid var(--status-error);
  color: var(--status-error);
  border-radius: 6px;
  font-size: 0.75rem;
  margin-bottom: 0.75rem;
  text-align: center;
}
</style>

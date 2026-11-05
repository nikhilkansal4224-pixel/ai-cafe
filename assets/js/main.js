/**
 * SOLARIS CAFÉ & ROASTERY - MASTER CLIENT-SIDE LOGIC
 * Manages Cart State, All 22 Pages Directory Modal, Search, Interactive Calculators, & Supabase
 */

// Ensure Supabase Integration Client is loaded if not already present
if (typeof document !== 'undefined' && !document.querySelector('script[src*="supabase-client.js"]')) {
  const sbScript = document.createElement('script');
  sbScript.src = 'assets/js/supabase-client.js';
  document.head.appendChild(sbScript);
}

// 1. All 22 Pages Registry
const CAFE_PAGES = [
  { title: "Home / Flagship Showcase", url: "index.html", cat: "Dine & Drink", desc: "Hero highlights, seasonal roasts & bakery features" },
  { title: "Full Cafe & Bakery Menu", url: "menu.html", cat: "Dine & Drink", desc: "Espresso, pour-overs, artisan viennoiserie, brunch" },
  { title: "Table Reservations & Tastings", url: "reservations.html", cat: "Dine & Drink", desc: "Book an intimate table, brunch spot, or tasting flight" },
  { title: "Private Events & Catering", url: "events.html", cat: "Dine & Drink", desc: "Cafe buyout, corporate coffee bars & masterclasses" },
  
  { title: "Artisan Roastery & Terroir", url: "roastery.html", cat: "Coffee & Craft", desc: "Direct trade origins, roast philosophy & bean profiles" },
  { title: "Online Coffee Store", url: "shop.html", cat: "Coffee & Craft", desc: "Specialty whole beans, brewing gear & merchandise" },
  { title: "Product Detail Showcase", url: "product-detail.html", cat: "Coffee & Craft", desc: "Mount Kenya Peaberry Reserve customizer" },
  { title: "Brewing Guides & Masterclass", url: "brew-guides.html", cat: "Coffee & Craft", desc: "Interactive brew timer and ratio calculator" },
  { title: "Coffee Club Subscriptions", url: "subscriptions.html", cat: "Coffee & Craft", desc: "Customizable recurring delivery with free tasting perks" },

  { title: "Our Story & Heritage", url: "about.html", cat: "About & Community", desc: "Our 2018 origins, founders, and farm-to-cup promise" },
  { title: "Our Locations & Cafes", url: "locations.html", cat: "About & Community", desc: "SoHo Flagship, Brooklyn Lab, Downtown Garden" },
  { title: "Meet the Baristas & Roasters", url: "team.html", cat: "About & Community", desc: "Q-graders, pastry masters, champion brewers" },
  { title: "Sustainability & Direct Trade", url: "sustainability.html", cat: "About & Community", desc: "Carbon neutrality, compostable packaging & farmer equity" },
  { title: "Careers & Open Positions", url: "careers.html", cat: "About & Community", desc: "Work with us: Barista, Roaster, Baker & Manager" },

  { title: "Customer Reviews & Press", url: "reviews.html", cat: "Journal & Rewards", desc: "Vogue Living, Food & Wine accolades, customer notes" },
  { title: "The Coffee Journal / Blog", url: "blog.html", cat: "Journal & Rewards", desc: "Roasting experiments, fermentation notes, brew science" },
  { title: "Journal Article Detail", url: "blog-post.html", cat: "Journal & Rewards", desc: "The Alchemy of Anaerobic Natural Fermentation" },
  { title: "The Bean Club Loyalty Program", url: "loyalty.html", cat: "Journal & Rewards", desc: "Earn beans, tier perks, points calculator" },
  { title: "Digital & Physical Gift Cards", url: "gift-cards.html", cat: "Journal & Rewards", desc: "Personalized vouchers with instant delivery" },
  { title: "Frequently Asked Questions", url: "faq.html", cat: "Support & Checkout", desc: "Sourcing, brewing, shipping, vegan options" },
  { title: "Contact Us & Inquiries", url: "contact.html", cat: "Support & Checkout", desc: "Get in touch, wholesale partnerships & support" },
  { title: "Shopping Cart & Checkout", url: "cart.html", cat: "Support & Checkout", desc: "Order summary, promo codes & instant checkout" },
  { title: "Barista Station & Live Queue", url: "barista-dashboard.html", cat: "Operations", desc: "Live order queue, dial-in parameters & arrival tickets" },
  { title: "Executive Admin Dashboard", url: "admin-dashboard.html", cat: "Operations", desc: "Revenue metrics, table bookings, applicant review & exports" }
];

// 2. Persistent Shopping Cart State
const CartState = {
  get items() {
    try {
      const stored = localStorage.getItem('solaris_cart');
      return stored ? JSON.parse(stored) : [
        { id: 'kenya-peaberry', title: 'Mount Kenya Peaberry Reserve', grind: 'Whole Bean', size: '250g', price: 24, qty: 1, img: 'assets/images/coffee_bag.jpg' },
        { id: 'almond-croissant', title: 'Pain au Chocolat & Almond Flakes', grind: 'Fresh Baked', size: 'Pair (2)', price: 9.5, qty: 1, img: 'assets/images/pastries_display.jpg' }
      ];
    } catch (e) {
      return [];
    }
  },
  set items(val) {
    localStorage.setItem('solaris_cart', JSON.stringify(val));
    updateCartUI();
  },
  addItem(item) {
    const current = this.items;
    const existing = current.find(i => i.id === item.id && i.grind === item.grind && i.size === item.size);
    if (existing) {
      existing.qty += (item.qty || 1);
    } else {
      current.push({
        id: item.id || 'item-' + Date.now(),
        title: item.title,
        grind: item.grind || 'Standard',
        size: item.size || 'Standard',
        price: parseFloat(item.price) || 0,
        qty: item.qty || 1,
        img: item.img || 'assets/images/coffee_bag.jpg'
      });
    }
    this.items = current;
    showToast(`Added "${item.title}" to your cart`);
    openCartDrawer();
  },
  updateQty(index, delta) {
    const current = this.items;
    if (current[index]) {
      current[index].qty += delta;
      if (current[index].qty <= 0) {
        current.splice(index, 1);
      }
      this.items = current;
    }
  },
  removeItem(index) {
    const current = this.items;
    current.splice(index, 1);
    this.items = current;
  },
  clear() {
    this.items = [];
  },
  getTotal() {
    return this.items.reduce((sum, item) => sum + (item.price * item.qty), 0);
  },
  getCount() {
    return this.items.reduce((sum, item) => sum + item.qty, 0);
  }
};

// 3. UI Helpers
function showToast(message) {
  let toast = document.getElementById('toastNotice');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toastNotice';
    toast.className = 'toast-notice';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.style.display = 'block';
  setTimeout(() => {
    toast.style.display = 'none';
  }, 3200);
}

function updateCartUI() {
  const badges = document.querySelectorAll('.cart-badge');
  const count = CartState.getCount();
  badges.forEach(b => {
    b.textContent = count;
    b.style.display = count > 0 ? 'flex' : 'none';
  });

  const drawerList = document.getElementById('cartDrawerItems');
  const drawerSubtotal = document.getElementById('drawerSubtotal');
  if (drawerList && drawerSubtotal) {
    drawerList.innerHTML = '';
    const items = CartState.items;
    if (items.length === 0) {
      drawerList.innerHTML = `
        <div style="text-align: center; padding: 3rem 1rem; color: var(--text-light);">
          <p style="font-size: 1.1rem; margin-bottom: 0.5rem; font-family: var(--font-serif); color: var(--text-main);">Your bag is currently empty</p>
          <p style="font-size: 0.88rem;">Explore our single-origin coffees and artisan viennoiserie.</p>
          <a href="shop.html" class="btn btn-sm btn-outline" style="margin-top: 1rem;">Browse Shop</a>
        </div>
      `;
      drawerSubtotal.textContent = '$0.00';
    } else {
      items.forEach((item, idx) => {
        const row = document.createElement('div');
        row.className = 'cart-item-row';
        row.innerHTML = `
          <img src="${item.img}" alt="${item.title}" class="cart-item-img">
          <div class="cart-item-info">
            <div class="cart-item-title">${item.title}</div>
            <div class="cart-item-meta">${item.size ? item.size : ''} ${item.grind ? '• ' + item.grind : ''}</div>
            <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 0.35rem;">
              <div style="display: inline-flex; align-items: center; gap: 0.35rem; border: 1px solid var(--border); border-radius: 4px; padding: 0.1rem 0.35rem; background: var(--bg-card);">
                <button type="button" onclick="CartState.updateQty(${idx}, -1)" style="font-size: 0.85rem; font-weight: 700; color: var(--text-muted); padding: 0 0.25rem; line-height: 1;">&minus;</button>
                <span style="font-size: 0.8rem; font-weight: 600; min-width: 1.1rem; text-align: center;">${item.qty}</span>
                <button type="button" onclick="CartState.updateQty(${idx}, 1)" style="font-size: 0.85rem; font-weight: 700; color: var(--text-muted); padding: 0 0.25rem; line-height: 1;">&#43;</button>
              </div>
              <div class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</div>
            </div>
          </div>
          <button class="cart-remove-btn" onclick="CartState.removeItem(${idx})" title="Remove item" style="color: var(--text-light); font-size: 1.2rem;">&times;</button>
        `;
        drawerList.appendChild(row);
      });
      drawerSubtotal.textContent = '$' + CartState.getTotal().toFixed(2);
    }
  }
}

function openCartDrawer() {
  const overlay = document.getElementById('cartDrawerOverlay');
  const drawer = document.getElementById('cartDrawer');
  if (overlay && drawer) {
    overlay.classList.add('open');
    drawer.classList.add('open');
    updateCartUI();
  }
}

function closeCartDrawer() {
  const overlay = document.getElementById('cartDrawerOverlay');
  const drawer = document.getElementById('cartDrawer');
  if (overlay && drawer) {
    overlay.classList.remove('open');
    drawer.classList.remove('open');
  }
}

function openPagesModal() {
  const modal = document.getElementById('pagesDirectoryModal');
  if (modal) modal.classList.add('open');
}

function closePagesModal() {
  const modal = document.getElementById('pagesDirectoryModal');
  if (modal) modal.classList.remove('open');
}

function openSearchModal() {
  const modal = document.getElementById('quickSearchModal');
  if (modal) {
    modal.classList.add('open');
    const input = document.getElementById('quickSearchInput');
    if (input) {
      input.value = '';
      input.focus();
      filterSearchResults('');
    }
  }
}

function closeSearchModal() {
  const modal = document.getElementById('quickSearchModal');
  if (modal) modal.classList.remove('open');
}

function filterSearchResults(query) {
  const resultsContainer = document.getElementById('searchResultsList');
  if (!resultsContainer) return;

  const q = query.toLowerCase().trim();
  const filtered = CAFE_PAGES.filter(p => p.title.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q));
  
  if (filtered.length === 0) {
    resultsContainer.innerHTML = '<li style="padding: 1.5rem; text-align: center; color: var(--text-light);">No matching pages found for "' + query + '"</li>';
    return;
  }

  resultsContainer.innerHTML = filtered.map(p => `
    <li class="search-result-item">
      <div>
        <a href="${p.url}" style="font-weight: 600; color: var(--text-main); font-size: 0.95rem;">${p.title}</a>
        <div style="font-size: 0.8rem; color: var(--text-light);">${p.desc}</div>
      </div>
      <span class="badge badge-neutral" style="font-size: 0.7rem;">${p.cat}</span>
    </li>
  `).join('');
}

// 4. Dom Ready Initializations
document.addEventListener('DOMContentLoaded', () => {
  // Update Cart Badge on startup
  updateCartUI();

  // Bind close buttons for modals
  document.querySelectorAll('[data-close-pages-modal]').forEach(b => b.addEventListener('click', closePagesModal));
  document.querySelectorAll('[data-close-search-modal]').forEach(b => b.addEventListener('click', closeSearchModal));
  document.querySelectorAll('[data-close-cart-drawer]').forEach(b => b.addEventListener('click', closeCartDrawer));

  // Quick Search input listener
  const searchInput = document.getElementById('quickSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => filterSearchResults(e.target.value));
  }

  // Keyboard Escape to close modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closePagesModal();
      closeSearchModal();
      closeCartDrawer();
    }
  });

  // Mobile menu toggle
  const mobileToggle = document.getElementById('mobileNavToggle');
  const mobileMenu = document.getElementById('mobileNavMenu');
  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => {
      mobileMenu.classList.toggle('open');
    });
  }

  // Filter Bar buttons
  document.querySelectorAll('.filter-bar .filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const parent = btn.closest('.filter-bar');
      parent.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterCategory = btn.getAttribute('data-filter');
      const targetItems = document.querySelectorAll('[data-category]');
      targetItems.forEach(item => {
        if (filterCategory === 'all' || item.getAttribute('data-category') === filterCategory) {
          item.style.display = '';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  // Accordion Toggles
  document.querySelectorAll('.accordion-header').forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      const wasActive = item.classList.contains('active');
      // If we want single open:
      const parent = item.parentElement;
      if (parent && parent.classList.contains('accordion-single')) {
        parent.querySelectorAll('.accordion-item').forEach(i => i.classList.remove('active'));
      }
      if (!wasActive) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  });
});

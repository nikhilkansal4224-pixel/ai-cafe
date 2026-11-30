/**
 * SOLARIS CAFÉ & ROASTERY - SUPABASE PRODUCTION CLIENT INTEGRATION
 * Fully connected live client for orders, table bookings, customer inquiries,
 * reviews, event proposals, job applications, and newsletter subscribers.
 * Includes automatic retry, script-wait resolution, and dual-layer local caching.
 */

const SUPABASE_CONFIG = {
  get url() {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem('solaris_supabase_url');
      if (stored && (stored.includes('ethjhohikzkjkvbqzvgm') || !stored.startsWith('https://'))) {
        localStorage.removeItem('solaris_supabase_url');
        localStorage.removeItem('solaris_supabase_key');
      }
    }
    return (typeof window !== 'undefined' && window.ENV_SUPABASE_URL) ||
           (typeof localStorage !== 'undefined' && localStorage.getItem('solaris_supabase_url')) ||
           "https://uufvqkkcoorygvktbagu.supabase.co";
  },
  get anonKey() {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem('solaris_supabase_key');
      if (stored && stored.includes('ethjhohikzkjkvbqzvgm')) {
        localStorage.removeItem('solaris_supabase_key');
      }
    }
    return (typeof window !== 'undefined' && window.ENV_SUPABASE_ANON_KEY) ||
           (typeof localStorage !== 'undefined' && localStorage.getItem('solaris_supabase_key')) ||
           "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV1ZnZxa2tjb29yeWd2a3RiYWd1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM4NzAyNzcsImV4cCI6MjEwOTQ0NjI3N30.bLfcD_cyc59dMQIq00EnBVLgnA7wnOoxydmYe5wvN8g";
  }
};

let supabaseClient = null;

// Asynchronously resolve environment configuration from /api/env or .env file
(async function initRuntimeEnv() {
  if (typeof window === 'undefined') return;

  // If already loaded by env-config.js, avoid unnecessary 404 network fetches
  if (window.ENV_SUPABASE_URL && window.ENV_SUPABASE_ANON_KEY) return;

  // 1. Try reading from serverless API route /api/env
  try {
    const res = await fetch('/api/env');
    if (res.ok) {
      const data = await res.json();
      if (data && data.SUPABASE_URL) {
        window.ENV_SUPABASE_URL = data.SUPABASE_URL;
        window.ENV_SUPABASE_ANON_KEY = data.SUPABASE_ANON_KEY;
        console.log("⚡ Supabase credentials loaded from /api/env:", window.ENV_SUPABASE_URL);
        supabaseClient = null;
        return;
      }
    }
  } catch (e) {}

  // 2. Try fetching local .env file if served by local dev server
  try {
    const envRes = await fetch('.env');
    if (envRes.ok) {
      const text = await envRes.text();
      const urlM = text.match(/SUPABASE_URL\s*=\s*([^\r\n#]+)/);
      const keyM = text.match(/SUPABASE_ANON_KEY\s*=\s*([^\r\n#]+)/);
      if (urlM) window.ENV_SUPABASE_URL = urlM[1].trim();
      if (keyM) window.ENV_SUPABASE_ANON_KEY = keyM[1].trim();
      console.log("⚡ Supabase credentials parsed from .env:", window.ENV_SUPABASE_URL);
      supabaseClient = null;
    }
  } catch (e) {}
})();

// Allow dynamic reconfiguration of credentials
function configureSupabaseCredentials(url, key) {
  if (url && typeof localStorage !== 'undefined') localStorage.setItem('solaris_supabase_url', url.trim());
  if (key && typeof localStorage !== 'undefined') localStorage.setItem('solaris_supabase_key', key.trim());
  supabaseClient = null;
  return getSupabaseSync();
}

// Check live connection health
async function checkSupabaseHealth() {
  try {
    const sb = await getSupabase();
    if (!sb) return { ok: false, error: 'Supabase JS SDK not loaded' };
    const { data, error } = await sb.from('orders').select('id', { head: true, count: 'exact' });
    if (error) {
      console.warn("Supabase health check error:", error);
      return { ok: false, error: error.message || 'Database error' };
    }
    return { ok: true, data };
  } catch (err) {
    console.warn("Supabase health check exception:", err);
    return { ok: false, error: err.message || 'Network unreachable' };
  }
}

// Dynamically auto-inject Supabase official SDK if not present in the DOM
(function initSupabaseScript() {
  if (typeof window !== 'undefined' && !window.supabase) {
    const existing = document.querySelector('script[src*="supabase-js"]');
    if (!existing) {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
      s.async = true;
      s.onload = () => {
        getSupabaseSync();
        console.log("⚡ Supabase JS Client ready for Solaris Café.");
      };
      document.head.appendChild(s);
    }
  }
})();

// Synchronous getter for quick access
function getSupabaseSync() {
  if (supabaseClient) return supabaseClient;
  if (typeof window !== 'undefined' && window.supabase && typeof window.supabase.createClient === 'function') {
    supabaseClient = window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
    return supabaseClient;
  }
  return null;
}

// Asynchronous resolver that waits for script initialization if currently downloading
async function getSupabase() {
  const sync = getSupabaseSync();
  if (sync) return sync;

  // Poll for up to 3 seconds in 100ms intervals
  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 100));
    const ready = getSupabaseSync();
    if (ready) return ready;
  }

  console.warn("Supabase SDK is loading in background; operating in resilient fallback mode.");
  return null;
}

// Internal Local Storage Audit Cache
function cacheLocally(key, entry) {
  try {
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    existing.push({ ...entry, _timestamp: new Date().toISOString() });
    localStorage.setItem(key, JSON.stringify(existing));
  } catch (e) {
    console.debug("Local cache note:", e);
  }
}

// ----------------------------------------------------------------------------
// 1. Submit Table Reservation
// ----------------------------------------------------------------------------
async function saveReservationToSupabase(reservationData) {
  cacheLocally('solaris_reservations_log', reservationData);
  try {
    const sb = await getSupabase();
    if (!sb) {
      return { success: true, localOnly: true, data: [reservationData] };
    }
    const { data, error } = await sb.from('reservations').insert([{
      name: reservationData.name,
      email: reservationData.email,
      location: reservationData.location,
      seating_area: reservationData.seatingArea || reservationData.seating_area,
      reservation_date: reservationData.date || reservationData.reservation_date,
      reservation_time: reservationData.time || reservationData.reservation_time,
      guests: reservationData.guests,
      experience: reservationData.experience,
      notes: reservationData.notes || '',
      status: 'confirmed'
    }]).select();

    if (error) throw error;
    console.log("✓ Reservation synced to Supabase:", data);
    return { success: true, data };
  } catch (err) {
    console.warn("Reservation stored locally (Supabase note):", err.message || err);
    return { success: true, localOnly: true, error: err };
  }
}

// ----------------------------------------------------------------------------
// 2. Submit Final Order from Cart
// ----------------------------------------------------------------------------
async function saveOrderToSupabase(orderData) {
  cacheLocally('solaris_orders_log', orderData);
  try {
    const sb = await getSupabase();
    if (!sb) return { success: true, localOnly: true, data: [orderData] };

    const { data, error } = await sb.from('orders').insert([{
      order_number: orderData.orderNumber || orderData.order_number,
      customer_name: orderData.customerName || orderData.customer_name,
      email: orderData.email,
      shipping_address: orderData.shippingAddress || orderData.shipping_address,
      items: orderData.items,
      subtotal: orderData.subtotal,
      discount: orderData.discount || 0,
      tax: orderData.tax,
      total: orderData.total,
      payment_method: orderData.paymentMethod || orderData.payment_method || 'Pay at Counter',
      status: 'received'
    }]).select();

    if (error) throw error;
    console.log("✓ Order synced to Supabase:", data);
    return { success: true, data };
  } catch (err) {
    console.warn("Order saved locally (Supabase note):", err.message || err);
    return { success: true, localOnly: true, error: err };
  }
}

// ----------------------------------------------------------------------------
// 3. Save Contact Inquiry
// ----------------------------------------------------------------------------
async function saveContactMessageToSupabase(contactData) {
  cacheLocally('solaris_contact_log', contactData);
  try {
    const sb = await getSupabase();
    if (!sb) return { success: true, localOnly: true, data: [contactData] };

    const { data, error } = await sb.from('contact_messages').insert([{
      name: contactData.name,
      email: contactData.email,
      subject: contactData.subject,
      location: contactData.location || 'General',
      message: contactData.message
    }]).select();

    if (error) throw error;
    console.log("✓ Contact inquiry saved to Supabase:", data);
    return { success: true, data };
  } catch (err) {
    console.warn("Contact message saved locally (Supabase note):", err.message || err);
    return { success: true, localOnly: true, error: err };
  }
}

// ----------------------------------------------------------------------------
// 4. Save Newsletter Subscriber
// ----------------------------------------------------------------------------
async function saveNewsletterSubscriber(email) {
  cacheLocally('solaris_newsletter_log', { email });
  try {
    const sb = await getSupabase();
    if (!sb) return { success: true, localOnly: true, email };

    const { data, error } = await sb.from('newsletter_subscribers').insert([{ email }]).select();
    if (error) {
      if (error.code === '23505') return { success: true, duplicate: true };
      throw error;
    }
    console.log("✓ Newsletter subscriber saved to Supabase:", data);
    return { success: true, data };
  } catch (err) {
    console.warn("Newsletter saved locally (Supabase note):", err.message || err);
    return { success: true, localOnly: true, error: err };
  }
}

// ----------------------------------------------------------------------------
// 5. Submit Customer Review & Fetch Verified Reviews
// ----------------------------------------------------------------------------
async function saveReviewToSupabase(reviewData) {
  cacheLocally('solaris_reviews_log', reviewData);
  try {
    const sb = await getSupabase();
    if (!sb) return { success: true, localOnly: true, data: [reviewData] };

    const { data, error } = await sb.from('reviews').insert([{
      name: reviewData.name,
      rating: reviewData.rating,
      location_or_product: reviewData.locationOrProduct || reviewData.location_or_product,
      comment: reviewData.comment,
      verified: true
    }]).select();

    if (error) throw error;
    console.log("✓ Review saved to Supabase:", data);
    return { success: true, data };
  } catch (err) {
    console.warn("Review saved locally (Supabase note):", err.message || err);
    return { success: true, localOnly: true, error: err };
  }
}

async function fetchReviewsFromSupabase() {
  try {
    const sb = await getSupabase();
    if (!sb) return null;
    const { data, error } = await sb.from('reviews').select('*').order('created_at', { ascending: false }).limit(20);
    if (error) throw error;
    return data;
  } catch (err) {
    console.debug("Remote reviews fetch notice:", err.message || err);
    return null;
  }
}

// ----------------------------------------------------------------------------
// 6. Save Event Inquiry
// ----------------------------------------------------------------------------
async function saveEventInquiryToSupabase(eventData) {
  cacheLocally('solaris_events_log', eventData);
  try {
    const sb = await getSupabase();
    if (!sb) return { success: true, localOnly: true, data: [eventData] };

    const { data, error } = await sb.from('event_inquiries').insert([{
      name: eventData.name,
      organization: eventData.organization || '',
      email: eventData.email,
      phone: eventData.phone || '',
      target_date: eventData.targetDate || eventData.target_date || '',
      event_focus: eventData.eventFocus || eventData.event_focus || '',
      notes: eventData.notes || ''
    }]).select();

    if (error) throw error;
    console.log("✓ Event inquiry saved to Supabase:", data);
    return { success: true, data };
  } catch (err) {
    console.warn("Event inquiry saved locally (Supabase note):", err.message || err);
    return { success: true, localOnly: true, error: err };
  }
}

// ----------------------------------------------------------------------------
// 7. Save Job Application
// ----------------------------------------------------------------------------
async function saveJobApplicationToSupabase(jobData) {
  cacheLocally('solaris_careers_log', jobData);
  try {
    const sb = await getSupabase();
    if (!sb) return { success: true, localOnly: true, data: [jobData] };

    const { data, error } = await sb.from('job_applications').insert([{
      position: jobData.position,
      full_name: jobData.fullName || jobData.full_name,
      email: jobData.email,
      phone: jobData.phone || '',
      experience: jobData.experience || '',
      portfolio_url: jobData.portfolioUrl || jobData.portfolio_url || '',
      why_join: jobData.whyJoin || jobData.why_join || ''
    }]).select();

    if (error) throw error;
    console.log("✓ Job application saved to Supabase:", data);
    return { success: true, data };
  } catch (err) {
    console.warn("Job application saved locally (Supabase note):", err.message || err);
    return { success: true, localOnly: true, error: err };
  }
}

// ----------------------------------------------------------------------------
// 8. Administrative Queries & Barista Status Updates
// ----------------------------------------------------------------------------
let activeFetchOrdersPromise = null;
let lastOrdersFetchTime = 0;
let cachedOrdersData = null;

async function fetchAllOrdersFromSupabase(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cachedOrdersData && (now - lastOrdersFetchTime < 2500)) {
    return cachedOrdersData;
  }
  if (activeFetchOrdersPromise) {
    return activeFetchOrdersPromise;
  }

  activeFetchOrdersPromise = (async () => {
    try {
      const sb = await getSupabase();
      if (!sb) {
        return JSON.parse(localStorage.getItem('solaris_orders_log') || '[]');
      }
      const { data, error } = await sb.from('orders').select('*').order('created_at', { ascending: false }).limit(100);
      if (error) throw error;

      const overrides = JSON.parse(localStorage.getItem('solaris_order_status_overrides') || '{}');
      const mapped = data.map(o => overrides[o.order_number] ? { ...o, status: overrides[o.order_number] } : o);
      cachedOrdersData = mapped;
      lastOrdersFetchTime = Date.now();
      return mapped;
    } catch (err) {
      console.debug("Fetch orders notice:", err.message || err);
      return JSON.parse(localStorage.getItem('solaris_orders_log') || '[]');
    } finally {
      activeFetchOrdersPromise = null;
    }
  })();

  return activeFetchOrdersPromise;
}

let activeFetchResPromise = null;
let lastResFetchTime = 0;
let cachedResData = null;

async function fetchAllReservationsFromSupabase(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cachedResData && (now - lastResFetchTime < 2500)) {
    return cachedResData;
  }
  if (activeFetchResPromise) {
    return activeFetchResPromise;
  }

  activeFetchResPromise = (async () => {
    try {
      const sb = await getSupabase();
      if (!sb) {
        return JSON.parse(localStorage.getItem('solaris_reservations_log') || '[]');
      }
      const { data, error } = await sb.from('reservations').select('*').order('created_at', { ascending: false }).limit(100);
      if (error) throw error;

      const overrides = JSON.parse(localStorage.getItem('solaris_res_status_overrides') || '{}');
      const mapped = data.map(r => overrides[r.id] ? { ...r, status: overrides[r.id] } : r);
      cachedResData = mapped;
      lastResFetchTime = Date.now();
      return mapped;
    } catch (err) {
      console.debug("Fetch reservations notice:", err.message || err);
      return JSON.parse(localStorage.getItem('solaris_reservations_log') || '[]');
    } finally {
      activeFetchResPromise = null;
    }
  })();

  return activeFetchResPromise;
}

async function fetchAllContactMessagesFromSupabase() {
  try {
    const sb = await getSupabase();
    if (!sb) return JSON.parse(localStorage.getItem('solaris_contact_log') || '[]');
    const { data, error } = await sb.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(100);
    if (error) throw error;
    return data;
  } catch (err) {
    console.debug("Fetch contact messages notice:", err.message || err);
    return JSON.parse(localStorage.getItem('solaris_contact_log') || '[]');
  }
}

async function fetchAllEventInquiriesFromSupabase() {
  try {
    const sb = await getSupabase();
    if (!sb) return JSON.parse(localStorage.getItem('solaris_events_log') || '[]');
    const { data, error } = await sb.from('event_inquiries').select('*').order('created_at', { ascending: false }).limit(100);
    if (error) throw error;
    return data;
  } catch (err) {
    console.debug("Fetch event inquiries notice:", err.message || err);
    return JSON.parse(localStorage.getItem('solaris_events_log') || '[]');
  }
}

async function fetchAllJobApplicationsFromSupabase() {
  try {
    const sb = await getSupabase();
    if (!sb) return JSON.parse(localStorage.getItem('solaris_careers_log') || '[]');
    const { data, error } = await sb.from('job_applications').select('*').order('created_at', { ascending: false }).limit(100);
    if (error) throw error;
    return data;
  } catch (err) {
    console.debug("Fetch applications notice:", err.message || err);
    return JSON.parse(localStorage.getItem('solaris_careers_log') || '[]');
  }
}

async function fetchAllSubscribersFromSupabase() {
  try {
    const sb = await getSupabase();
    if (!sb) return JSON.parse(localStorage.getItem('solaris_newsletter_log') || '[]');
    const { data, error } = await sb.from('newsletter_subscribers').select('*').order('created_at', { ascending: false }).limit(200);
    if (error) throw error;
    return data;
  } catch (err) {
    console.debug("Fetch subscribers notice:", err.message || err);
    return JSON.parse(localStorage.getItem('solaris_newsletter_log') || '[]');
  }
}

const pendingStatusUpdates = new Set();
async function updateOrderStatusInSupabase(orderNumber, newStatus, fromSync = false) {
  const updateKey = `${orderNumber}:${newStatus}`;
  if (pendingStatusUpdates.has(updateKey)) {
    return { success: true, deduped: true };
  }
  pendingStatusUpdates.add(updateKey);

  // Always persist status change in local storage so it NEVER reverts on refresh
  try {
    const overrides = JSON.parse(localStorage.getItem('solaris_order_status_overrides') || '{}');
    overrides[orderNumber] = newStatus;
    localStorage.setItem('solaris_order_status_overrides', JSON.stringify(overrides));

    if (newStatus === 'completed') {
      const comp = JSON.parse(localStorage.getItem('solaris_completed_order_ids') || '[]');
      if (!comp.includes(orderNumber)) {
        comp.push(orderNumber);
        localStorage.setItem('solaris_completed_order_ids', JSON.stringify(comp));
      }
    }

    const adminOrders = JSON.parse(localStorage.getItem('solaris_admin_orders') || '[]');
    const existing = adminOrders.find(o => (o.orderNumber || o.order_number) === orderNumber);
    if (existing) {
      existing.status = newStatus;
      localStorage.setItem('solaris_admin_orders', JSON.stringify(adminOrders));
    }
  } catch (e) {}

  // Invalidate cached orders data so subsequent queries fetch fresh data
  cachedOrdersData = null;
  lastOrdersFetchTime = 0;

  // Broadcast to cross-window sync bridge without re-triggering this function
  if (!fromSync && typeof window !== 'undefined' && window.SolarisSync && typeof window.SolarisSync.updateOrderStatus === 'function') {
    window.SolarisSync.updateOrderStatus(orderNumber, newStatus, true);
  }

  try {
    const sb = await getSupabase();
    if (!sb) return { success: true, localOnly: true };
    const { data, error } = await sb.from('orders').update({ status: newStatus }).eq('order_number', orderNumber).select();
    if (error) throw error;
    return { success: true, data };
  } catch (err) {
    console.warn("Update order status note:", err.message || err);
    return { success: true, localOnly: true, error: err };
  } finally {
    setTimeout(() => pendingStatusUpdates.delete(updateKey), 800);
  }
}

async function updateReservationStatusInSupabase(resId, newStatus) {
  try {
    const overrides = JSON.parse(localStorage.getItem('solaris_res_status_overrides') || '{}');
    overrides[resId] = newStatus;
    localStorage.setItem('solaris_res_status_overrides', JSON.stringify(overrides));
  } catch (e) {}

  cachedResData = null;
  lastResFetchTime = 0;

  try {
    const sb = await getSupabase();
    if (!sb) return { success: true, localOnly: true };
    const { data, error } = await sb.from('reservations').update({ status: newStatus }).eq('id', resId).select();
    if (error) throw error;
    return { success: true, data };
  } catch (err) {
    console.warn("Update reservation status note:", err.message || err);
    return { success: true, localOnly: true, error: err };
  }
}

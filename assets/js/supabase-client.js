/**
 * SOLARIS CAFÉ & ROASTERY - SUPABASE LIVE CLIENT INTEGRATION
 * Connects forms, orders, reservations, reviews, and subscribers to Supabase PostgreSQL.
 */

const SUPABASE_CONFIG = {
  url: "https://ethjhohikzkjkvbqzvgm.supabase.co",
  anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV0aGpob2hpa3pramt2YnF6dmdtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE5OTUwODAsImV4cCI6MjEwNzU3MTA4MH0.qYb1h9R2cbm76tJYzF6gxEfi2MlI2KKE7Usf9SeA1-E"
};

let supabaseClient = null;

// Dynamically auto-inject Supabase official SDK if not present
(function initSupabaseScript() {
  if (typeof window !== 'undefined' && !window.supabase) {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
    s.async = true;
    s.onload = () => {
      getSupabase();
      console.log("⚡ Supabase JS Client initialized successfully for Solaris Cafe.");
    };
    document.head.appendChild(s);
  }
})();

// Initialize Supabase Client instance
function getSupabase() {
  if (supabaseClient) return supabaseClient;
  if (typeof window !== 'undefined' && window.supabase && typeof window.supabase.createClient === 'function') {
    supabaseClient = window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
    return supabaseClient;
  }
  return null;
}

// 1. Submit Table Reservation
async function saveReservationToSupabase(reservationData) {
  try {
    const sb = getSupabase();
    if (!sb) {
      console.warn("Supabase SDK connecting...");
      return { success: true, localOnly: true };
    }
    const { data, error } = await sb.from('reservations').insert([{
      name: reservationData.name,
      email: reservationData.email,
      location: reservationData.location,
      seating_area: reservationData.seatingArea,
      reservation_date: reservationData.date,
      reservation_time: reservationData.time,
      guests: reservationData.guests,
      experience: reservationData.experience,
      notes: reservationData.notes || '',
      status: 'confirmed'
    }]).select();

    if (error) throw error;
    console.log("Reservation synced to Supabase:", data);
    return { success: true, data };
  } catch (err) {
    console.error("Error saving reservation to Supabase:", err);
    return { success: false, error: err };
  }
}

// 2. Submit Final Order from Cart
async function saveOrderToSupabase(orderData) {
  try {
    const sb = getSupabase();
    if (!sb) return { success: true, localOnly: true };

    const { data, error } = await sb.from('orders').insert([{
      order_number: orderData.orderNumber,
      customer_name: orderData.customerName,
      email: orderData.email,
      shipping_address: orderData.shippingAddress,
      items: orderData.items,
      subtotal: orderData.subtotal,
      discount: orderData.discount || 0,
      tax: orderData.tax,
      total: orderData.total,
      status: 'received'
    }]).select();

    if (error) throw error;
    console.log("Order synced to Supabase:", data);
    return { success: true, data };
  } catch (err) {
    console.error("Error saving order to Supabase:", err);
    return { success: false, error: err };
  }
}

// 3. Save Contact Inquiry
async function saveContactMessageToSupabase(contactData) {
  try {
    const sb = getSupabase();
    if (!sb) return { success: true, localOnly: true };

    const { data, error } = await sb.from('contact_messages').insert([{
      name: contactData.name,
      email: contactData.email,
      subject: contactData.subject,
      location: contactData.location || 'General',
      message: contactData.message
    }]).select();

    if (error) throw error;
    console.log("Contact inquiry saved to Supabase:", data);
    return { success: true, data };
  } catch (err) {
    console.error("Error saving contact message to Supabase:", err);
    return { success: false, error: err };
  }
}

// 4. Save Newsletter Subscriber
async function saveNewsletterSubscriber(email) {
  try {
    const sb = getSupabase();
    if (!sb) return { success: true, localOnly: true };

    const { data, error } = await sb.from('newsletter_subscribers').insert([{ email }]).select();
    if (error) {
      if (error.code === '23505') return { success: true, duplicate: true };
      throw error;
    }
    console.log("Newsletter subscriber saved to Supabase:", data);
    return { success: true, data };
  } catch (err) {
    console.error("Error saving subscriber to Supabase:", err);
    return { success: false, error: err };
  }
}

// 5. Submit Customer Review & Fetch Verified Reviews
async function saveReviewToSupabase(reviewData) {
  try {
    const sb = getSupabase();
    if (!sb) return { success: true, localOnly: true };

    const { data, error } = await sb.from('reviews').insert([{
      name: reviewData.name,
      rating: reviewData.rating,
      location_or_product: reviewData.locationOrProduct,
      comment: reviewData.comment,
      verified: true
    }]).select();

    if (error) throw error;
    console.log("Review saved to Supabase:", data);
    return { success: true, data };
  } catch (err) {
    console.error("Error saving review to Supabase:", err);
    return { success: false, error: err };
  }
}

async function fetchReviewsFromSupabase() {
  try {
    const sb = getSupabase();
    if (!sb) return null;
    const { data, error } = await sb.from('reviews').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  } catch (err) {
    console.error("Error fetching reviews from Supabase:", err);
    return null;
  }
}

// 6. Save Event Inquiry
async function saveEventInquiryToSupabase(eventData) {
  try {
    const sb = getSupabase();
    if (!sb) return { success: true, localOnly: true };

    const { data, error } = await sb.from('event_inquiries').insert([{
      name: eventData.name,
      organization: eventData.organization || '',
      email: eventData.email,
      phone: eventData.phone || '',
      target_date: eventData.targetDate || '',
      event_focus: eventData.eventFocus || '',
      notes: eventData.notes || ''
    }]).select();

    if (error) throw error;
    console.log("Event inquiry saved to Supabase:", data);
    return { success: true, data };
  } catch (err) {
    console.error("Error saving event inquiry to Supabase:", err);
    return { success: false, error: err };
  }
}

// 7. Save Job Application
async function saveJobApplicationToSupabase(jobData) {
  try {
    const sb = getSupabase();
    if (!sb) return { success: true, localOnly: true };

    const { data, error } = await sb.from('job_applications').insert([{
      position: jobData.position,
      full_name: jobData.fullName,
      email: jobData.email,
      phone: jobData.phone || '',
      experience: jobData.experience || '',
      portfolio_url: jobData.portfolioUrl || '',
      why_join: jobData.whyJoin || ''
    }]).select();

    if (error) throw error;
    console.log("Job application saved to Supabase:", data);
    return { success: true, data };
  } catch (err) {
    console.error("Error saving job application to Supabase:", err);
    return { success: false, error: err };
  }
}

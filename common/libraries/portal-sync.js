/**
 * SOLARIS CAFE - REALTIME CROSS-PORTAL SYNCHRONIZATION ENGINE
 * Enables instant two-way state synchronization between Barista Portal,
 * Admin Operations Portal, and Customer Cafe across different domains/origins.
 */

(function (window) {
  const BRIDGE_URL = 'https://solaris-artisan-cafe.vercel.app/storage-bridge';
  const callbacks = [];
  let bridgeIframe = null;
  let isBridgeReady = false;
  let pendingMessages = [];

  const broadcastCh = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('solaris_portal_sync') : null;

  function initBridge() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('solaris-sync-bridge-iframe')) return;

    bridgeIframe = document.createElement('iframe');
    bridgeIframe.id = 'solaris-sync-bridge-iframe';
    bridgeIframe.src = BRIDGE_URL;
    bridgeIframe.style.display = 'none';
    bridgeIframe.style.width = '0';
    bridgeIframe.style.height = '0';
    bridgeIframe.style.border = 'none';
    bridgeIframe.style.position = 'absolute';
    bridgeIframe.style.left = '-9999px';

    bridgeIframe.onload = () => {
      isBridgeReady = true;
      while (pendingMessages.length > 0) {
        const m = pendingMessages.shift();
        sendToBridge(m);
      }
      // Request initial state from bridge
      sendToBridge({ type: 'SOLARIS_GET_STATE' });
    };

    document.body ? document.body.appendChild(bridgeIframe) : document.addEventListener('DOMContentLoaded', () => document.body.appendChild(bridgeIframe));
  }

  function sendToBridge(msg) {
    if (bridgeIframe && bridgeIframe.contentWindow && isBridgeReady) {
      try {
        bridgeIframe.contentWindow.postMessage(msg, '*');
      } catch (e) {
        console.debug('Bridge post error:', e);
      }
    } else {
      pendingMessages.push(msg);
    }
  }

  // Listen to messages from bridge iframe and BroadcastChannel
  window.addEventListener('message', (event) => {
    const msg = event.data;
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'SOLARIS_BRIDGE_READY' || msg.type === 'SOLARIS_PONG' || msg.type === 'SOLARIS_STATE_DATA') {
      isBridgeReady = true;
      if (msg.state) {
        mergeRemoteState(msg.state);
      }
    }

    if (msg.type === 'SOLARIS_ORDER_STATUS_CHANGED') {
      if (msg.orderNumber && msg.status) {
        applyLocalOverride(msg.orderNumber, msg.status);
        triggerCallbacks(msg.orderNumber, msg.status, msg.state);
      }
    }
  });

  if (broadcastCh) {
    broadcastCh.onmessage = (event) => {
      const msg = event.data;
      if (msg && msg.type === 'SOLARIS_ORDER_STATUS_CHANGED') {
        applyLocalOverride(msg.orderNumber, msg.status);
        triggerCallbacks(msg.orderNumber, msg.status, msg.state);
      }
    };
  }

  function applyLocalOverride(orderNumber, status) {
    try {
      const overrides = JSON.parse(localStorage.getItem('solaris_order_status_overrides') || '{}');
      overrides[orderNumber] = status;
      localStorage.setItem('solaris_order_status_overrides', JSON.stringify(overrides));

      if (status === 'completed') {
        const comp = JSON.parse(localStorage.getItem('solaris_completed_order_ids') || '[]');
        if (!comp.includes(orderNumber)) {
          comp.push(orderNumber);
          localStorage.setItem('solaris_completed_order_ids', JSON.stringify(comp));
        }
      }
    } catch (e) {}
  }

  function mergeRemoteState(state) {
    if (!state) return;
    try {
      if (state.overrides) {
        const localOverrides = JSON.parse(localStorage.getItem('solaris_order_status_overrides') || '{}');
        const merged = { ...localOverrides, ...state.overrides };
        localStorage.setItem('solaris_order_status_overrides', JSON.stringify(merged));
      }
      if (state.completed && Array.isArray(state.completed)) {
        const localComp = JSON.parse(localStorage.getItem('solaris_completed_order_ids') || '[]');
        state.completed.forEach(id => {
          if (!localComp.includes(id)) localComp.push(id);
        });
        localStorage.setItem('solaris_completed_order_ids', JSON.stringify(localComp));
      }
      triggerCallbacks(null, null, state);
    } catch (e) {}
  }

  function triggerCallbacks(orderNumber, status, state) {
    callbacks.forEach(cb => {
      try { cb(orderNumber, status, state); } catch (e) { console.error('Sync callback error:', e); }
    });
  }

  const SolarisSync = {
    init: initBridge,

    updateOrderStatus: function (orderNumber, status, fromSupabase = false) {
      applyLocalOverride(orderNumber, status);

      // Send to bridge
      sendToBridge({
        type: 'SOLARIS_UPDATE_ORDER_STATUS',
        orderNumber,
        status
      });

      // Broadcast to any same-origin windows
      if (broadcastCh) {
        try {
          broadcastCh.postMessage({
            type: 'SOLARIS_ORDER_STATUS_CHANGED',
            orderNumber,
            status
          });
        } catch (e) {}
      }

      // Supabase update only if not already initiated by Supabase
      if (!fromSupabase && typeof updateOrderStatusInSupabase === 'function') {
        updateOrderStatusInSupabase(orderNumber, status, true).catch(() => {});
      }
    },

    onOrderUpdate: function (cb) {
      if (typeof cb === 'function') callbacks.push(cb);
    },

    requestSync: function () {
      sendToBridge({ type: 'SOLARIS_GET_STATE' });
    },

    resetAll: function () {
      sendToBridge({ type: 'SOLARIS_RESET_DEMO' });
    },

    startPolling: function (intervalMs) {
      setInterval(() => {
        sendToBridge({ type: 'SOLARIS_GET_STATE' });
      }, intervalMs || 3000);
    }
  };

  window.SolarisSync = SolarisSync;

  // Auto-init on load
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initBridge);
    } else {
      initBridge();
    }
  }
})(typeof window !== 'undefined' ? window : this);

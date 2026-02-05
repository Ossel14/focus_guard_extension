// Focus Guard - Background Service Worker
// Manifest V3 Chrome Extension

// ============================================
// CONSTANTS
// ============================================

const GRACE_PERIOD_DURATION = 5 * 60 * 1000; // 5 minutes in milliseconds
const NOTIFICATION_ID = 'focus-guard-notification';

// Distracting site patterns
const DISTRACTING_PATTERNS = [
  /^https?:\/\/(www\.)?instagram\.com\/.*/,
  /^https?:\/\/(www\.)?tiktok\.com\/.*/,
  /^https?:\/\/(www\.)?youtube\.com\/shorts\/.*/  // Only YouTube Shorts
];

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Check if a URL matches any distracting pattern
 */
function isDistractingSite(url) {
  if (!url) return false;
  return DISTRACTING_PATTERNS.some(pattern => pattern.test(url));
}

/**
 * Check if we're currently in a grace period
 */
async function isInGracePeriod() {
  const result = await chrome.storage.local.get(['gracePeriodEnd']);
  const gracePeriodEnd = result.gracePeriodEnd || 0;
  const now = Date.now();
  
  // If grace period has ended, clear it
  if (gracePeriodEnd > 0 && now >= gracePeriodEnd) {
    await chrome.storage.local.remove(['gracePeriodEnd']);
    return false;
  }
  
  return now < gracePeriodEnd;
}

/**
 * Set a new grace period
 */
async function setGracePeriod() {
  const gracePeriodEnd = Date.now() + GRACE_PERIOD_DURATION;
  await chrome.storage.local.set({ gracePeriodEnd });
  console.log('Grace period set until:', new Date(gracePeriodEnd));
}

/**
 * Clear the grace period
 */
async function clearGracePeriod() {
  await chrome.storage.local.remove(['gracePeriodEnd']);
}

/**
 * Show the Focus Guard notification
 */
async function showFocusNotification() {
  // Clear any existing notification first
  await chrome.notifications.clear(NOTIFICATION_ID);
  
  // Create new notification with buttons
  chrome.notifications.create(NOTIFICATION_ID, {
    type: 'basic',
    iconUrl: 'icon.png',
    title: '⚠️ Focus Guard',
    message: 'You said you want to work. What do you want to do?',
    buttons: [
      { title: '⏳ Give me 5 minutes' },
      { title: '🔒 Lock in' }
    ],
    priority: 2,
    requireInteraction: true  // Keep notification visible until user acts
  });
}

/**
 * Redirect tab to new tab page
 */
async function lockInTab(tabId) {
  try {
    await chrome.tabs.update(tabId, { url: 'chrome://newtab' });
  } catch (error) {
    console.error('Error redirecting tab:', error);
  }
}

// ============================================
// EVENT HANDLERS
// ============================================

/**
 * Handle tab updates (navigation, URL changes)
 */
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  // Only process when URL changes and is complete
  if (changeInfo.status !== 'complete' || !tab.url) {
    return;
  }
  
  // Check if it's a distracting site
  if (!isDistractingSite(tab.url)) {
    return;
  }
  
  console.log('Distracting site detected:', tab.url);
  
  // Check if we're in grace period
  const inGracePeriod = await isInGracePeriod();
  if (inGracePeriod) {
    console.log('In grace period - no notification shown');
    return;
  }
  
  // Show notification
  await showFocusNotification();
  
  // Store the tab ID for later use when user clicks button
  await chrome.storage.local.set({ lastDistractingTabId: tabId });
});

/**
 * Handle tab activation (switching between tabs)
 */
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  // Get the active tab info
  const tab = await chrome.tabs.get(activeInfo.tabId);
  
  // Check if it's a distracting site
  if (!isDistractingSite(tab.url)) {
    return;
  }
  
  console.log('Switched to distracting site:', tab.url);
  
  // Check if we're in grace period
  const inGracePeriod = await isInGracePeriod();
  if (inGracePeriod) {
    console.log('In grace period - no notification shown');
    return;
  }
  
  // Show notification
  await showFocusNotification();
  
  // Store the tab ID
  await chrome.storage.local.set({ lastDistractingTabId: activeInfo.tabId });
});

/**
 * Handle notification button clicks
 */
chrome.notifications.onButtonClicked.addListener(async (notificationId, buttonIndex) => {
  if (notificationId !== NOTIFICATION_ID) {
    return;
  }
  
  // Get the tab ID that triggered the notification
  const result = await chrome.storage.local.get(['lastDistractingTabId']);
  const tabId = result.lastDistractingTabId;
  
  // Clear the notification
  await chrome.notifications.clear(NOTIFICATION_ID);
  
  if (buttonIndex === 0) {
    // Button 0: "Give me 5 minutes"
    console.log('User chose: Give me 5 minutes');
    await setGracePeriod();
    
  } else if (buttonIndex === 1) {
    // Button 1: "Lock in"
    console.log('User chose: Lock in');
    await clearGracePeriod();
    
    // Redirect the tab if it still exists
    if (tabId) {
      try {
        await lockInTab(tabId);
      } catch (error) {
        console.error('Tab may have been closed:', error);
      }
    }
  }
  
  // Clean up stored tab ID
  await chrome.storage.local.remove(['lastDistractingTabId']);
});

/**
 * Handle notification close (clicked X or auto-dismissed)
 */
chrome.notifications.onClosed.addListener(async (notificationId, byUser) => {
  if (notificationId === NOTIFICATION_ID) {
    console.log('Notification closed by user:', byUser);
    // Clean up stored tab ID
    await chrome.storage.local.remove(['lastDistractingTabId']);
  }
});

// ============================================
// INITIALIZATION
// ============================================

console.log('Focus Guard extension loaded');

// Clean up any expired grace periods on startup
(async () => {
  await isInGracePeriod();
})();
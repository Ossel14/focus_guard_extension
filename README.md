# Focus Guard Chrome Extension

A simple Chrome extension to help you stay focused by detecting and managing access to distracting websites.

## Features

- 🎯 Detects when you visit Instagram, TikTok, or YouTube Shorts
- ⚠️ Shows desktop notification with two options
- ⏳ **Give me 5 minutes**: Grants a 5-minute grace period
- 🔒 **Lock in**: Immediately redirects to a new tab
- 💾 Persistent storage: Grace period survives browser restarts

## Sites Monitored

- Instagram (instagram.com)
- TikTok (tiktok.com)
- YouTube Shorts ONLY (youtube.com/shorts/*)
  - Regular YouTube videos are NOT blocked

## Installation

### Step 1: Download the Extension Files

Make sure you have all these files in a folder:
- `manifest.json`
- `background.js`
- `icon.png`

### Step 2: Load the Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions`
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **Load unpacked**
4. Select the folder containing the extension files
5. The extension is now installed!

### Step 3: Grant Permissions

When you first visit a monitored site, Chrome may ask you to grant permissions. Click **Allow** to enable notifications.

## How It Works

### Detection
- Monitors tab navigation and switching
- Checks URLs against pattern list
- Distinguishes YouTube Shorts from regular videos

### Notification
- Shows desktop notification when distracting site is detected
- Two-button choice system
- Notification stays visible until you choose

### Grace Period
- Starts a 5-minute timer when "Give me 5 minutes" is clicked
- No notifications during grace period
- Automatically resumes after 5 minutes
- Persists across browser restarts

### Lock In
- Immediately redirects current tab to `chrome://newtab`
- Clears any active grace period
- Resumes full monitoring

## Technical Details

- **Manifest Version**: 3
- **Service Worker**: Background script (no persistent background page)
- **Storage**: chrome.storage.local (persistent)
- **Permissions**: tabs, notifications, storage
- **Host Permissions**: Instagram, TikTok, YouTube

## Files Structure

```
focus-guard/
├── manifest.json    # Extension configuration
├── background.js    # Service worker with core logic
├── icon.png        # Extension icon
└── README.md       # This file
```

## Troubleshooting

### Notifications not showing
- Check Chrome notification permissions in System Settings
- Ensure notifications are enabled for Chrome
- Right-click extension icon → Options → Check permissions

### Extension not detecting sites
- Verify the extension is enabled in `chrome://extensions`
- Check that you granted host permissions
- Reload the extension after making changes

### Grace period not working
- Check browser console for errors (`chrome://extensions` → Details → Inspect views: service worker)
- Verify storage permissions are granted

## Customization

### Add More Sites
Edit `background.js` and add patterns to `DISTRACTING_PATTERNS`:

```javascript
const DISTRACTING_PATTERNS = [
  /^https?:\/\/(www\.)?instagram\.com\/.*/,
  /^https?:\/\/(www\.)?tiktok\.com\/.*/,
  /^https?:\/\/(www\.)?youtube\.com\/shorts\/.*/,
  /^https?:\/\/(www\.)?reddit\.com\/.*/, // Add Reddit
];
```

### Change Grace Period Duration
Edit the constant in `background.js`:

```javascript
const GRACE_PERIOD_DURATION = 10 * 60 * 1000; // 10 minutes
```

## Privacy

- ✅ No data collection
- ✅ No external API calls
- ✅ All data stored locally
- ✅ Open source code

## License

Free to use and modify.
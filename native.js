// ═══════════════════════════════════════════
//  NATIVE (iOS app) FEATURES
//  Haptics, safe storage of progress, daily reminder.
//  In a normal browser every function here is a harmless no-op,
//  so the GitHub Pages version behaves exactly as before.
// ═══════════════════════════════════════════
(function () {
  const C = window.Capacitor;
  const isNative = !!(C && C.isNativePlatform && C.isNativePlatform());

  const plugins = {};
  function plugin(name) {
    if (!isNative) return null;
    if (!(name in plugins)) {
      plugins[name] = (C.registerPlugin && C.registerPlugin(name)) || (C.Plugins && C.Plugins[name]) || null;
    }
    return plugins[name];
  }
  // Native calls must never break the app: swallow and log failures
  function call(name, method, arg) {
    const p = plugin(name);
    if (!p || typeof p[method] !== 'function') return Promise.resolve(null);
    return Promise.resolve(p[method](arg)).catch(err => { console.warn(name + '.' + method, err); return null; });
  }

  // Local calendar day as YYYY-MM-DD (offset in days from today)
  function localDay(offset) {
    const d = new Date();
    d.setDate(d.getDate() + (offset || 0));
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  // ── Storage: mirror every tf_* key into native Preferences ──
  // iOS may clear a web view's localStorage when the device runs low on space;
  // Preferences (UserDefaults) is kept with the app. The app keeps using
  // localStorage synchronously; this copy is the backup it is restored from.
  const PREFIX = 'tf_';
  if (isNative) {
    const origSet = Storage.prototype.setItem;
    const origRemove = Storage.prototype.removeItem;
    Storage.prototype.setItem = function (key, value) {
      origSet.call(this, key, value);
      if (this === window.localStorage && String(key).startsWith(PREFIX)) {
        call('Preferences', 'set', { key: String(key), value: String(value) });
      }
    };
    Storage.prototype.removeItem = function (key) {
      origRemove.call(this, key);
      if (this === window.localStorage && String(key).startsWith(PREFIX)) {
        call('Preferences', 'remove', { key: String(key) });
      }
    };

    const localKeys = Object.keys(localStorage).filter(k => k.startsWith(PREFIX));
    if (localKeys.length === 0) {
      // localStorage is empty: restore from the backup (if any) and reload once
      call('Preferences', 'keys').then(res => {
        const keys = ((res && res.keys) || []).filter(k => k.startsWith(PREFIX));
        if (!keys.length || sessionStorage.getItem('tf_restored')) return;
        // Never overwrite progress written since the page loaded
        if (Object.keys(localStorage).some(k => k.startsWith(PREFIX))) return;
        return Promise.all(keys.map(k => call('Preferences', 'get', { key: k }).then(r => {
          if (r && r.value != null) origSet.call(localStorage, k, r.value);
        }))).then(() => {
          sessionStorage.setItem('tf_restored', '1');
          location.reload();
        });
      });
    } else {
      // Make sure the backup is complete (e.g. progress made before this version)
      localKeys.forEach(k => call('Preferences', 'set', { key: k, value: localStorage.getItem(k) }));
    }
  }

  // ── Haptics ──
  const HAPTICS = {
    tap:     ['impact',       { style: 'LIGHT' }],    // card revealed / flipped
    correct: ['impact',       { style: 'MEDIUM' }],   // Got it
    again:   ['notification', { type: 'WARNING' }],   // Again / wrong answer
    done:    ['notification', { type: 'SUCCESS' }],   // session finished
  };
  function haptic(kind) {
    const h = HAPTICS[kind];
    if (h) call('Haptics', h[0], h[1]);
  }

  // ── Daily reminder ──
  // Instead of one repeating notification, the next 14 days are scheduled
  // individually, skipping today once the user has studied, so nobody is
  // nagged on a day they already practised. Re-planned on every launch
  // and after every session.
  const REMINDER_KEY = 'tf_reminder';
  const FIRST_ID = 100, DAYS = 14;
  const REMINDER_TEXT = {
    en: { title: 'Thai Foundation',
          streak: n => `Keep your 🔥 ${n}-day streak going — a few cards today?`,
          plain: 'A few minutes of Thai today? Your cards are ready.' },
    th: { title: 'Thai Foundation',
          streak: n => `รักษาสถิติ 🔥 ${n} วันต่อเนื่องไว้นะ — ทบทวนสักนิดไหม?`,
          plain: 'วันนี้ฝึกภาษาไทยสักไม่กี่นาทีไหม? การ์ดพร้อมแล้ว' },
  };

  function getReminder() {
    try { return { on: false, time: '19:00', ...JSON.parse(localStorage.getItem(REMINDER_KEY) || '{}') }; }
    catch (e) { return { on: false, time: '19:00' }; }
  }
  function saveReminder(r) { localStorage.setItem(REMINDER_KEY, JSON.stringify(r)); }

  async function planReminders() {
    if (!isNative) return;
    await call('LocalNotifications', 'cancel', {
      notifications: Array.from({ length: DAYS + 1 }, (_, i) => ({ id: FIRST_ID + i })),
    });
    const r = getReminder();
    if (!r.on) return;

    const [hh, mm] = r.time.split(':').map(Number);
    const studiedToday = localStorage.getItem('tf_last_date') === localDay(0);
    const streak = parseInt(localStorage.getItem('tf_streak') || '0', 10);
    const lang = localStorage.getItem('tf_ui_lang') === 'th' ? 'th' : 'en';
    const t = REMINDER_TEXT[lang];

    const now = new Date();
    const notifications = [];
    for (let day = 0; day <= DAYS; day++) {
      const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + day, hh, mm);
      if (at <= now || (day === 0 && studiedToday)) continue;
      // The streak is only still alive on the first reminder after the last study day
      const streakAlive = streak > 0 && ((day === 0 && !studiedToday) || (day === 1 && studiedToday));
      notifications.push({
        id: FIRST_ID + day,
        title: t.title,
        body: streakAlive ? t.streak(streak) : t.plain,
        schedule: { at },
      });
    }
    if (notifications.length) await call('LocalNotifications', 'schedule', { notifications });
  }

  // Turn the reminder on (asking iOS for permission) or off. Resolves to the new state.
  async function setReminderOn(on) {
    const r = getReminder();
    if (on) {
      const res = await call('LocalNotifications', 'requestPermissions');
      if (!res || res.display !== 'granted') return { ...r, on: false, denied: true };
    }
    r.on = on;
    saveReminder(r);
    await planReminders();
    return r;
  }
  async function setReminderTime(time) {
    const r = getReminder();
    r.time = time;
    saveReminder(r);
    await planReminders();
    return r;
  }

  window.Native = { isNative, haptic, localDay, getReminder, setReminderOn, setReminderTime, planReminders };
})();

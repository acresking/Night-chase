// Night Chase for the computer: a window around the same game the phones run
const { app, BrowserWindow, protocol, net, ipcMain, powerSaveBlocker, session, Menu } = require('electron'), path = require('path'), fs = require('fs'), { pathToFileURL } = require('url'), { Link } = require('./link'), fresh = require('./fresh');
let DIR = path.join(__dirname, 'game'); const conf = (() => { try { return JSON.parse(fs.readFileSync(path.join(app.isPackaged ? process.resourcesPath : __dirname, 'store.json'), 'utf8')); } catch { return {}; } })();
let steam = null, win = null, link = null, awake = 0;
if (/^\d+$/.test(String(conf.steam || ''))) try { const s = require('steamworks.js'); if (!process.argv.includes('--no-steam') && s.restartAppIfNecessary(+conf.steam)) app.exit(0); steam = s.init(+conf.steam); s.electronEnableSteamOverlay(); } catch { steam = null; } // without Steam running the game still plays
for (const [k, v] of [['force_high_performance_gpu'], ['autoplay-policy', 'no-user-gesture-required'], ['disable-features', 'HardwareMediaKeyHandling']]) app.commandLine.appendSwitch(k, v);
app.setPath('userData', process.env.NIGHTCHASE_DATA || path.join(app.getPath('appData'), 'Night Chase')); app.setAppUserModelId('game.nightchase'); Menu.setApplicationMenu(null);
protocol.registerSchemesAsPrivileged([{ scheme: 'game', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
const file = n => path.join(app.getPath('userData'), n), read = n => { try { return JSON.parse(fs.readFileSync(file(n), 'utf8')); } catch { return null; } }, write = (n, o) => { try { fs.writeFileSync(file(n) + '.new', JSON.stringify(o)); fs.renameSync(file(n) + '.new', file(n)); } catch { } };
const CSP = "default-src 'none'; script-src 'self'; worker-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; media-src 'self' data: blob:; connect-src 'self' https://night-chase.crdr.workers.dev wss://night-chase.crdr.workers.dev; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'"; // the page runs the game's own files and talks to the game's own server, nothing else
const shop = !!(conf.steam || conf.store); if (!shop) DIR = fresh.pick(app.getPath('userData'), app.getVersion()) || DIR;
const full = v => { win.setFullScreen(v); write('window.json', { full: v }); };
if (!app.requestSingleInstanceLock()) app.quit(); else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    protocol.handle('game', r => { const p = decodeURIComponent(new URL(r.url).pathname), f = path.normalize(path.join(DIR, p === '/' ? 'index.html' : p)); return f.startsWith(DIR + path.sep) && fs.existsSync(f) ? net.fetch(pathToFileURL(f).href).then(a => { const h = new Headers(a.headers); h.set('content-security-policy', CSP); h.set('x-content-type-options', 'nosniff'); return new Response(a.body, { status: a.status, headers: h }); }) : new Response('', { status: 404 }); });
    session.defaultSession.setPermissionRequestHandler((w, p, ok) => ok(p === 'fullscreen')); session.defaultSession.setPermissionCheckHandler((w, p) => p === 'fullscreen' || p === 'clipboard-sanitized-write');
    const w = read('window.json') || {}; win = new BrowserWindow({ width: 1280, height: 720, minWidth: 640, minHeight: 360, show: false, backgroundColor: '#0c0b08', title: 'Night Chase', icon: path.join(__dirname, 'icon.png'), fullscreen: process.env.NIGHTCHASE_WINDOW ? false : w.full !== false, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, webviewTag: false, devTools: !app.isPackaged, backgroundThrottling: false, spellcheck: false } });
    win.once('ready-to-show', () => win.show()); win.on('page-title-updated', e => e.preventDefault()); const say = (c, ...a) => { if (win && !win.isDestroyed()) win.webContents.send(c, ...a); };
    win.on('enter-full-screen', () => say('full', true)); win.on('leave-full-screen', () => say('full', false)); win.on('closed', () => { link.stop(); win = null; });
    win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && !i.isAutoRepeat && (i.key === 'F11' || i.key === 'Enter' && i.alt)) { e.preventDefault(); full(!win.isFullScreen()); } });
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); win.webContents.on('will-navigate', (e, u) => { if (!u.startsWith('game://night/')) e.preventDefault(); }); win.webContents.on('render-process-gone', () => win && win.webContents.reload());
    link = new Link((t, id, d) => say('link', t, id, d)); const mine = e => win && e.sender === win.webContents;
    ipcMain.on('link', (e, k, s) => { if (mine(e) && ['host', 'join', 'send', 'stop'].includes(k)) link[k](s); }); ipcMain.on('full', (e, v) => mine(e) && full(!!v)); ipcMain.on('quit', e => mine(e) && app.quit());
    ipcMain.on('boot', e => e.returnValue = !mine(e) ? {} : { shop, full: w.full !== false, save: read('save.json') }); ipcMain.on('save', (e, o) => { if (mine(e) && o && typeof o === 'object' && JSON.stringify(o).length < 4e6) write('save.json', o); e.returnValue = 1; });
    ipcMain.on('fresh', (e, k) => { if (!mine(e) || shop) return; if (k === 'restart') { app.relaunch(); return app.quit(); } fresh[k]?.((s, d) => say('fresh', s, d)); }); let well = 0;
    ipcMain.on('state', (e, s) => { if (!mine(e)) return; if (!well++) fresh.fine(); if (s === 2 && !awake) awake = powerSaveBlocker.start('prevent-display-sleep') + 1; else if (s !== 2 && awake) { powerSaveBlocker.stop(awake - 1); awake = 0; } });
    ipcMain.on('feat', (e, k) => { if (mine(e) && steam && /^[a-z0-9]{1,32}$/i.test(k)) try { if (!steam.achievement.isActivated(k)) steam.achievement.activate(k); } catch { } });
    win.loadURL('game://night/');
  });
  app.on('window-all-closed', () => app.quit());
}

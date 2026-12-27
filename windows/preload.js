const { contextBridge, ipcRenderer: ipc } = require('electron'), boot = ipc.sendSync('boot');
// the save lives in one plain file as well, which Steam Cloud or Epic can carry between computers; the file is the one that counts
try { if (boot.save) for (const [k, v] of Object.entries(boot.save)) if (k.startsWith('nightchase.') && typeof v === 'string') localStorage.setItem(k, v); } catch { }
const L = k => s => ipc.send('link', k, s);
contextBridge.exposeInMainWorld('Link', { host: L('host'), join: () => ipc.send('link', 'join'), send: s => ipc.send('link', 'send', String(s)), stop: L('stop') });
contextBridge.exposeInMainWorld('Games', { unlock: k => ipc.send('feat', String(k)) });
contextBridge.exposeInMainWorld('PC', { full: boot.full, setFull: v => ipc.send('full', !!v), quit: () => ipc.send('quit'), state: s => ipc.send('state', s), save: o => { ipc.sendSync('save', o); }, shop: boot.shop, fresh: { check: () => ipc.send('fresh', 'check'), get: () => ipc.send('fresh', 'get'), restart: () => ipc.send('fresh', 'restart') }, on: f => { ipc.on('fresh', (e, k, d) => f('fresh', k, d)); ipc.on('link', (e, t, id, d) => f('link', t, id, d)); ipc.on('full', (e, v) => f('full', v)); } });

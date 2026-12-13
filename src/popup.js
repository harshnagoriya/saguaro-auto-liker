(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  let tabId, state = null, busy = false;
  const buttons = ['start', 'stop', 'previous', 'next', 'like'];
  function call(fn, ...args) {
    return new Promise((resolve, reject) => fn(...args, value => {
      const error = chrome.runtime.lastError;
      if (error) reject(new Error(error.message)); else resolve(value);
    }));
  }
  function render() {
    $('connection').textContent = state ? 'Instagram connected' : 'Not connected';
    $('connection').classList.toggle('connected', !!state);
    $('status').textContent = !state ? 'Offline' : state.running ? 'Session active' : 'Ready';
    $('description').textContent = !state ? 'Open or reload instagram.com, then reopen Saguaro.' :
      state.running ? 'Browse at your own pace. Every action is yours.' : 'Start a session to enable browsing controls.';
    $('time').textContent = SaguaroCore.formatTime(state?.elapsed || 0);
    $('navigation').textContent = String(state?.navigation || 0);
    $('start').disabled = busy || !state || state.running;
    $('stop').disabled = busy || !state?.running;
    for (const id of ['previous','next','like']) $(id).disabled = busy || !state?.running || !state.hasPost || (id === 'like' && !state.canLike);
    $('activity').replaceChildren();
    for (const item of state?.activity || []) {
      const li = document.createElement('li'); li.textContent = item.message; $('activity').append(li);
    }
    $('empty').hidden = !!state?.activity?.length;
  }
  async function command(name) {
    if (busy || tabId === undefined) return;
    busy = true; render(); $('error').textContent = '';
    try {
      const result = await call(chrome.tabs.sendMessage.bind(chrome.tabs), tabId, { namespace:'saguaro', command:name });
      if (!result) throw new Error('No reply from Instagram. Reload the page.');
      state = result.status;
      if (!result.ok) $('error').textContent = result.error;
    } catch (error) { state = null; $('error').textContent = error.message; }
    finally { busy = false; render(); }
  }
  for (const id of buttons) $(id).addEventListener('click', () => command(id));
  $('refresh').addEventListener('click', () => command('status'));
  async function init() {
    render();
    try {
      const [tab] = await call(chrome.tabs.query.bind(chrome.tabs), { active:true, currentWindow:true });
      if (!tab || !/^https:\/\/www\.instagram\.com\//.test(tab.url || '')) return;
      tabId = tab.id; await command('status');
    } catch (error) { $('error').textContent = error.message; }
  }
  init();
})();

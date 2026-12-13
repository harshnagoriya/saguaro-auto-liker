/* Per-tab automation. Starts only after an explicit user request. */
(() => {
  'use strict';
  if (globalThis.__saguaroLoaded) return;
  globalThis.__saguaroLoaded = true;
  const core = globalThis.SaguaroCore;
  let started = null, elapsed = 0, navigation = 0, likes = 0, activity = [];
  let cycleTimer = null;
  let autoScroll = true, autoLike = true;
  let requested = new WeakSet();
  const articles = () => Array.from(document.querySelectorAll('main article'));
  const current = () => core.currentPost(articles(), innerWidth, innerHeight);
  const visible = () => !document.hidden && location.pathname === '/';
  function note(message) {
    activity = [{ message, time: Date.now() }, ...activity].slice(0, 10);
  }
  function status() {
    return { running: started !== null, paused: started !== null && !visible(), elapsed: elapsed + (started === null ? 0 : Date.now() - started),
      navigation, likes, autoScroll, autoLike, activity, hasPost: Boolean(current()), canLike: Boolean(core.exactLikeButton(current())) };
  }
  function clearTimers() {
    if (cycleTimer !== null) clearInterval(cycleTimer);
    cycleTimer = null;
  }
  function likeCandidate(candidate) {
    if (!candidate) return false;
    const { post, button } = candidate;
    requested.add(post);
    button.click(); likes++; note('Like requested (not independently verified)');
    return true;
  }
  function likeCurrent() {
    const post = current();
    return likeCandidate(core.visibleLikeCandidate(post ? [post] : [], innerWidth, innerHeight, requested));
  }
  function schedule() {
    clearTimers();
    if (started === null) return;
    if (!autoScroll && !autoLike) return;
    cycleTimer = setInterval(() => {
      if (!visible() || started === null) return;
      // Check the currently visible controls before moving the viewport.
      // If a request is made, leave the viewport in place until the next cycle.
      if (autoLike && likeCandidate(core.visibleLikeCandidate(articles(), innerWidth, innerHeight, requested))) return;
      if (autoScroll) {
        window.scrollBy({top: Math.max(120, Math.round(innerHeight * .42)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
        navigation++;
      }
    }, 4000);
  }
  function stop() {
    clearTimers();
    if (started !== null) { elapsed += Date.now() - started; started = null; note('Session ended'); }
  }
  function handle(command, options) {
    if (command === 'status') return;
    if (command === 'configure') {
      if (typeof options?.autoScroll === 'boolean') autoScroll = options.autoScroll;
      if (typeof options?.autoLike === 'boolean') autoLike = options.autoLike;
      schedule(); return;
    }
    if (command === 'start') {
      if (started === null) {
        if (!visible()) throw new Error('Open the Instagram home feed first.');
        if (!autoScroll && !autoLike) throw new Error('Enable auto-scroll or auto-like first.');
        elapsed = 0; navigation = 0; likes = 0; activity = []; started = Date.now();
        note('Session started'); schedule();
      }
      return;
    }
    if (command === 'stop') { stop(); return; }
    if (started === null || !visible()) throw new Error('Start a session on the visible home feed first.');
    const posts = articles(), post = current();
    if (command === 'next' || command === 'previous') {
      const i = posts.indexOf(post);
      const target = posts[i + (command === 'next' ? 1 : -1)];
      if (!target) throw new Error('No adjacent loaded post. Scroll manually to load more.');
      target.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      navigation++; note(command === 'next' ? 'Moved to next post' : 'Moved to previous post');
    } else if (command === 'like') {
      if (!likeCurrent()) throw new Error('No unambiguous visible unliked post.');
    } else throw new Error('Unknown command.');
  }
  window.addEventListener('pagehide', stop);
  chrome.runtime.onMessage.addListener((message, sender, reply) => {
    if (sender.id !== chrome.runtime.id || message?.namespace !== 'saguaro') return;
    try { handle(message.command, message.options); reply({ ok: true, status: status() }); }
    catch (error) { reply({ ok: false, error: error.message, status: status() }); }
  });
})();

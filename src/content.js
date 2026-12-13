/* Per-tab state. No timers, scrolling or engagement without user input. */
(() => {
  'use strict';
  if (globalThis.__saguaroLoaded) return;
  globalThis.__saguaroLoaded = true;
  const core = globalThis.SaguaroCore;
  let started = null, elapsed = 0, navigation = 0, activity = [];
  const articles = () => Array.from(document.querySelectorAll('main article'));
  const current = () => core.currentPost(articles(), innerWidth, innerHeight);
  function note(message) {
    activity = [{ message, time: Date.now() }, ...activity].slice(0, 10);
  }
  function status() {
    return { running: started !== null, elapsed: elapsed + (started === null ? 0 : Date.now() - started),
      navigation, activity, hasPost: Boolean(current()), canLike: Boolean(core.exactLikeButton(current())) };
  }
  function stop() {
    if (started !== null) { elapsed += Date.now() - started; started = null; note('Session ended'); }
  }
  function handle(command) {
    if (command === 'status') return;
    if (command === 'start') {
      if (started === null) { elapsed = 0; navigation = 0; activity = []; started = Date.now(); note('Session started'); }
      return;
    }
    if (command === 'stop') { stop(); return; }
    if (started === null) throw new Error('Start a session first.');
    const posts = articles(), post = current();
    if (command === 'next' || command === 'previous') {
      const i = posts.indexOf(post);
      const target = posts[i + (command === 'next' ? 1 : -1)];
      if (!target) throw new Error('No adjacent loaded post. Scroll manually to load more.');
      target.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      navigation++; note(command === 'next' ? 'Moved to next post' : 'Moved to previous post');
    } else if (command === 'like') {
      // One explicit popup action, one visible post. Never retry or click Unlike.
      const button = core.exactLikeButton(post);
      if (!button || !core.visibleArea(button.getBoundingClientRect(), innerWidth, innerHeight)) throw new Error('No unambiguous visible Like button. Like manually on the page.');
      button.click(); note('Like requested (not independently verified)');
    } else throw new Error('Unknown command.');
  }
  chrome.runtime.onMessage.addListener((message, sender, reply) => {
    if (sender.id !== chrome.runtime.id || message?.namespace !== 'saguaro') return;
    try { handle(message.command); reply({ ok: true, status: status() }); }
    catch (error) { reply({ ok: false, error: error.message, status: status() }); }
  });
})();

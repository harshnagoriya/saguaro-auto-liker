/* Shared, dependency-free browser and test helpers. */
(function (root) {
  'use strict';
  function visibleArea(rect, width, height) {
    return Math.max(0, Math.min(rect.right, width) - Math.max(rect.left, 0)) *
      Math.max(0, Math.min(rect.bottom, height) - Math.max(rect.top, 0));
  }
  function currentPost(posts, width, height) {
    return Array.from(posts).reduce((best, post) => {
      const area = visibleArea(post.getBoundingClientRect(), width, height);
      return area > best.area ? { post, area } : best;
    }, { post: null, area: 0 }).post;
  }
  function exactLikeButton(post) {
    if (!post) return null;
    // Fail closed if the accessible label or markup is ambiguous.
    const buttons = Array.from(post.querySelectorAll('button, [role="button"]'));
    const matches = buttons.filter(button => {
      if (button.disabled || button.getAttribute('aria-disabled') === 'true') return false;
      const label = button.getAttribute('aria-label');
      const svg = button.querySelector('svg[aria-label]');
      return label ? label === 'Like' : svg?.getAttribute('aria-label') === 'Like';
    });
    return matches.length === 1 ? matches[0] : null;
  }
  function visibleLikeCandidate(posts, width, height, requested) {
    for (const post of posts) {
      if (requested.has(post) || !visibleArea(post.getBoundingClientRect(), width, height)) continue;
      const button = exactLikeButton(post);
      if (button && visibleArea(button.getBoundingClientRect(), width, height)) return { post, button };
    }
    return null;
  }
  function formatTime(ms) {
    const seconds = Math.floor(Math.max(0, ms) / 1000);
    return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
  }
  const api = { visibleArea, currentPost, exactLikeButton, visibleLikeCandidate, formatTime };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SaguaroCore = api;
})(globalThis);

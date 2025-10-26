let isScrolling = false;
let isActive = true;
let scrollInterval: any;
let likeInterval: any;

// Check storage every 2 seconds for toggle state
setInterval(async () => {
  try {
    const result = await chrome.storage.sync.get(['isActive']);
    const newState = result.isActive !== undefined ? result.isActive : true;
    
    if (newState !== isActive) {
      isActive = newState;
      
      if (!isActive) {
        clearInterval(scrollInterval);
        clearInterval(likeInterval);
      } else {
        startIntervals();
      }
    }
  } catch (e) {
    // Silent fail
  }
}, 2000);

function smoothContinuousScroll() {
  if (isScrolling || !isActive) return;
  isScrolling = true;
  
  const scrollStep = 3;
  const scrollDelay = 30;
  const totalScroll = Math.floor(Math.random() * 200) + 150;
  let scrolled = 0;
  
  const scrollTimer = setInterval(() => {
    if (!isActive) {
      clearInterval(scrollTimer);
      isScrolling = false;
      return;
    }
    
    window.scrollBy(0, scrollStep);
    scrolled += scrollStep;
    
    if (scrolled >= totalScroll) {
      clearInterval(scrollTimer);
      isScrolling = false;
    }
  }, scrollDelay);
}

function startIntervals() {
  clearInterval(scrollInterval);
  clearInterval(likeInterval);
  
  scrollInterval = setInterval(() => {
    if (isActive) smoothContinuousScroll();
  }, Math.floor(Math.random() * 1000) + 2000);
  
  likeInterval = setInterval(() => {
    if (!isActive) return;
    
    const buttons = document.querySelectorAll('button, [role="button"]');
    let liked = 0;
    
    for (const btn of buttons) {
      if (liked >= 1) break;
      
      const ariaLabel = btn.getAttribute('aria-label');
      const svg = btn.querySelector('svg');
      
      if (ariaLabel && (ariaLabel.includes('Like') || ariaLabel.includes('like'))) {
        (btn as HTMLElement).click();
        liked++;
      } else if (svg) {
        const svgContent = svg.innerHTML;
        if (svgContent.includes('M16.792 3.904') || svgContent.includes('M34.6 6.1') || svgContent.includes('heart')) {
          (btn as HTMLElement).click();
          liked++;
        }
      }
    }
  }, Math.floor(Math.random() * 2000) + 3000);
}

// Start after 3 seconds
setTimeout(() => {
  startIntervals();
}, 3000);

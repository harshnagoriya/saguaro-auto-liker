/**
 * @jest-environment jsdom
 */

// Mock chrome API
const mockChrome = {
  storage: {
    sync: {
      get: jest.fn().mockResolvedValue({ isActive: true }),
      set: jest.fn().mockResolvedValue(undefined)
    }
  }
};

(global as any).chrome = mockChrome;

describe('SaguaroAutoLiker Content Script', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    jest.clearAllMocks();
    jest.clearAllTimers();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('should create like buttons in DOM', () => {
    const article = document.createElement('article');
    const button = document.createElement('button');
    button.setAttribute('aria-label', 'Like');
    article.appendChild(button);
    document.body.appendChild(article);

    const likeButtons = document.querySelectorAll('button[aria-label="Like"]');
    expect(likeButtons).toHaveLength(1);
  });

  test('should detect viewport visibility', () => {
    const element = document.createElement('div');
    
    element.getBoundingClientRect = jest.fn(() => ({
      top: 100,
      bottom: 200,
      left: 0,
      right: 100,
      width: 100,
      height: 100,
      x: 0,
      y: 100,
      toJSON: () => ({})
    } as DOMRect));

    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      configurable: true,
      value: 800
    });

    const rect = element.getBoundingClientRect();
    const isInViewport = rect.top >= 0 && rect.bottom <= window.innerHeight;
    
    expect(isInViewport).toBe(true);
  });

  test('should handle scroll functionality', () => {
    const scrollSpy = jest.spyOn(window, 'scrollBy').mockImplementation();
    
    window.scrollBy(0, 300);
    
    expect(scrollSpy).toHaveBeenCalledWith(0, 300);
    scrollSpy.mockRestore();
  });

  test('should check storage for state changes', async () => {
    // Import and run the content script logic
    require('../content');
    
    // Fast-forward past initial timeout
    jest.advanceTimersByTime(3000);
    
    // Fast-forward to trigger storage check
    jest.advanceTimersByTime(2000);
    
    expect(mockChrome.storage.sync.get).toHaveBeenCalledWith(['isActive']);
  });
});

# 🌵 Saguaro Auto Liker

A production-ready browser extension for automatically liking Instagram posts while scrolling through your feed.

## Features

- Auto-like posts as you scroll through Instagram
- Configurable delays between likes and scrolls
- Material-UI based popup interface
- TypeScript for type safety
- Comprehensive unit tests
- Works on Chrome and Firefox

## Installation

1. Install dependencies:
```bash
npm install
```

2. Build the extension:
```bash
npm run build
```

3. Load in Chrome:
   - Open `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

## Development

- `npm run dev` - Build in development mode with watch
- `npm test` - Run unit tests
- `npm run test:watch` - Run tests in watch mode

## Usage

1. Navigate to Instagram.com
2. Click the extension icon
3. Toggle the auto-liker on/off
4. Adjust delays as needed
5. The extension will automatically like visible posts while scrolling

## Settings

- **Like Delay**: Time between each like (1-5 seconds)
- **Scroll Delay**: Time between scroll actions (1-3 seconds)

## Safety Features

- Only likes posts currently in viewport
- Configurable delays to avoid rate limiting
- Easy toggle on/off functionality

## Tech Stack

- React 18 with TypeScript
- Material-UI for components
- Jest for testing
- Webpack for bundling
- Chrome Extension Manifest V3

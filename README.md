# Multi-Layered Interactive Visualization

An interactive web application for visualizing hierarchical data through smooth, zoomable layer transitions. Built with React, TypeScript, Konva, and GSAP.

## Demo Video

[![Watch Demo](https://img.shields.io/badge/▶️-Watch_Demo-red?style=for-the-badge)](# "Video coming soon")

*Video demonstration coming soon*

## Overview

This application provides an intuitive way to explore complex hierarchical data structures. Users can navigate through multiple layers using smooth animations, with each layer containing nodes arranged in a circular pattern. The implementation features continuous zoom functionality and multiple navigation methods.

**Key Features:**

- Smooth layer transitions with GSAP animations
- Continuous scroll-to-zoom functionality with automatic layer transitions
- Multiple navigation methods (scroll, click, right-click, UI controls)
- Dynamic background color transitions
- Real-time zoom percentage indicator
- Responsive design for desktop and mobile
- Performance-optimized canvas rendering

## Technology Stack

- **React 19** - UI framework
- **TypeScript** - Type safety and better developer experience
- **Konva + React-Konva** - High-performance canvas rendering
- **GSAP** - Professional animation library
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Icon library
- **Vite** - Fast build tool and development server
- **Bun** - Fast package manager and runtime

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) v1.0 or higher
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd Visualli-ai-challenge

# Install dependencies
bun install
```

### Development

```bash
# Start development server
bun run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Production Build

```bash
# Build for production
bun run build

# Preview production build
bun run preview
```

## Usage

### Navigation Methods

- **Scroll Zoom**: Scroll up while hovering over a node to zoom in. At 220% zoom, automatically transition to the child layer. Scroll down to zoom out; at 60% zoom, return to the parent layer.
- **Click Navigation**: Left-click a node to instantly navigate to its child layer
- **Right-Click**: Right-click anywhere to return to the parent layer
- **Home Button**: Click the home icon to return to the root layer
- **Layer Bubbles**: Click navigation bubbles to jump directly to previously visited layers

### Data Configuration

Edit `src/data/data.json` to customize the visualization:

```json
{
  "layers": [
    {
      "id": "layer-id",
      "color": "#background-color",
      "nodes": [
        {
          "id": "node-id",
          "label": "Node Label",
          "radius": 70,
          "color": "#node-color",
          "child": "child-layer-id"
        }
      ]
    }
  ]
}
```

## Project Structure

```
Visualli-ai-challenge/
├── public/
│   └── vite.svg
├── src/
│   ├── assets/
│   │   └── react.svg
│   ├── components/
│   │   ├── CanvasLayer.tsx       # Main canvas component
│   │   ├── HomeButton.tsx        # Home navigation button
│   │   ├── LayerNavigator.tsx    # Navigation UI
│   │   ├── NavigationPanel.tsx   # Navigation panel component
│   │   └── Node.tsx              # Node rendering
│   ├── data/
│   │   └── data.json             # Layer configuration
│   ├── utils/
│   │   └── gsapAnimations.ts     # Animation definitions
│   ├── App.css                   # App styles
│   ├── App.tsx                   # Root component
│   ├── index.css                 # Global styles
│   └── main.tsx                  # Entry point
├── .gitignore
├── bun.lock
├── eslint.config.js
├── index.html
├── package.json
├── README.md
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## License

MIT License - See LICENSE file for details

---

Built with React, TypeScript, Konva, and GSAP

## 🎬 How It Works - The Water Cycle Example

I chose the water cycle as the demo because most of us learned about it in school, but there's actually way more to it than we remember! Here's how it's organized:

1. **The Big Picture**: Start with the main stages - Evaporation, Condensation, Precipitation, and Collection
2. **Dig Deeper**: Click on any stage to see what's really happening behind the scenes
3. **Go Even Deeper**: Some layers have even more detailed sub-layers to explore!

### How to Play Around With It 🎮

Here's all the ways you can navigate (yep, there are a lot of options!):

- **Scroll Zoom**: Hover over a node and scroll up to zoom in gradually. Keep scrolling and when you hit 220% zoom - boom! - you automatically dive into that layer. Scroll down to zoom out, and at 60% you'll pop back to the parent layer.
- **Quick Click**: Don't want to scroll? Just left-click on any node to instantly jump into it.
- **Back Out**: Right-click anywhere to quickly return to the previous layer (like hitting the back button).
- **Home Sweet Home**: See that 🏠 button? Click it anytime to jump straight back to the beginning.
- **Jump Around**: Those bubbles on the side show everywhere you've been. Click any of them to jump directly to that layer.
- **Zoom Tracker**: While you're zooming, check the top-right corner to see your current zoom percentage in real-time.

## 🛠️ Under the Hood

Okay, I know this is getting a bit technical, but if you're curious about how it's built, here's the deal:

### The Tech Stack (and Why I Picked Each One)

| What I Used | What It Does | Why I Chose It |
|------------|---------|------------|
| **React 19** | The main framework | It's great for building interactive UIs, and the component system keeps everything organized |
| **TypeScript** | Adds types to JavaScript | Catches bugs before they happen and makes the code way easier to understand |
| **Konva + React-Konva** | Canvas rendering | Handles all the graphics super efficiently - way better than regular HTML for this use case |
| **GSAP** | Makes things move smoothly | Honestly the best animation library out there. It's what the pros use! |
| **Vite** | Development server & bundler | Lightning fast, and development updates happen instantly |
| **Bun** | Package manager | It's like npm but way faster. Seriously, try it! |

### How the Data Works 📊

All the layers and nodes are defined in a simple JSON file. Here's what it looks like:

```json
{
  "layers": [
    {
      "id": "unique-layer-id",
      "color": "#hexcolor",
      "nodes": [
        {
          "id": "node-id",
          "label": "Display Name",
          "radius": 80,
          "color": "#nodecolor",
          "child": "child-layer-id"
        }
      ]
    }
  ]
}
```

**Why this structure is awesome:**
- Super easy to read and modify
- You can add new layers without touching any code
- Works with any number of nested levels
- Each layer and node can have its own colors and styling

### How the Components Talk to Each Other 🗣️

```
App.tsx (The Boss)
└── CanvasLayer.tsx (Where the magic happens)
    ├── LayerNavigator.tsx (Navigation controls)
    └── Node.tsx (Individual circles you click on)
```

**Here's what each one does:**

1. **App.tsx**: Keeps track of which layer you're on, where you've been, and what color the background should be
2. **CanvasLayer.tsx**: Handles all the rendering and interaction logic - this is where most of the work happens
3. **Node.tsx**: Just draws the individual circles and handles when you hover or click on them
4. **LayerNavigator.tsx**: The home button and those navigation bubbles on the side

### The Animation Magic ✨

This was honestly the most fun part to build! Here's how the zooming works:

**Continuous Zooming:**

You know those cool "Powers of Ten" or "Scale of the Universe" websites? That's what I was going for here:

1. **Scroll to Zoom**: 
   - Your mouse wheel controls how zoomed in/out you are (from 60% to 220%)
   - GSAP makes the zooming feel smooth and natural
   - Everything zooms from the center of the screen
   - You can see the current zoom percentage in the top corner

2. **Automatic Layer Transitions**:
   - **Hit 220% while hovering on a node?** Automatically dive into that layer!
   - **Zoom out to 60%?** Pop back to the parent layer!
   
**Layer Transition Choreography:**

I spent a lot of time getting these animations to feel just right:

- **Zooming In**: 
  1. Current layer gets bigger (1.3x) and fades away
  2. Switch to the new layer behind the scenes
  3. New layer starts small (0.9x) and grows to normal size while fading in

- **Zooming Out**:
  1. Current layer shrinks down (0.9x) and fades out
  2. Switch back to parent layer
  3. Parent starts big (1.3x) and shrinks to normal size while fading in

- **Direct Click**:
  - Same smooth animation, just triggered instantly instead of waiting for the zoom threshold

The whole thing is carefully timed so it feels natural and not jarring. Trust me, I tried a lot of different timings before settling on these! 😅

### Keeping Track of State 🧠

The app remembers:

- **currentLayer**: Which layer you're looking at right now
- **visitedLayers**: Your navigation history (like browser breadcrumbs)
- **bgColor**: The background color, which smoothly transitions as you navigate
- **isAnimating**: A flag to prevent animations from stacking on top of each other (trust me, you don't want that!)

## 💭 Design Decisions & Why I Made Them

### Canvas vs Regular HTML/SVG?

I went with Canvas (using Konva) because:
- It's way more performant when you have lots of elements
- Animations are smoother
- It's easier to handle complex interactions
- It scales really well if you want to add more nodes

### GSAP vs CSS Animations?

GSAP all the way because:
- You can control the timing of multiple things happening in sequence
- Way better easing functions (makes things feel more natural)
- You can run code at any point during the animation
- Works the same across all browsers (no weird quirks!)

### Bun vs npm/yarn?

Honestly? It's just faster. Like, way faster. And it does everything npm does, so why not? 🤷‍♂️

## 🚀 Want to Run It Yourself?

### What You'll Need

- **Bun** (v1.0 or later) - [Grab it here](https://bun.sh)
- A modern browser (Chrome, Firefox, Safari, Edge - they all work!)

### Getting Started

```bash
# Clone this repo
git clone <repository-url>
cd Visualli-ai-challenge

# Install everything
bun install
```

### Fire It Up!

```bash
# Start the dev server
bun run dev
```

Then open [http://localhost:5173](http://localhost:5173) and start exploring!

### Building for Production

```bash
# Create an optimized build
bun run build

# Preview it locally
bun run preview
```

## 🎨 Want to Customize It?

### Adding Your Own Data

Just edit `src/data/data.json`! Here's a template:

```json
{
  "layers": [
    {
      "id": "your-layer-id",
      "color": "#background-color",
      "nodes": [
        {
          "id": "node-1",
          "label": "Node Label",
          "radius": 70,
          "color": "#node-color",
          "child": "child-layer-id"
        }
      ]
    }
  ]
}
```

**Pro tips:**
- 3-4 nodes per layer looks best (not too crowded, not too empty)
- Keep node radius between 50-100px
- Make sure your node colors contrast well with the background
- Build logical hierarchies - think about what makes sense to zoom into

## ✅ What This Thing Can Do

Just to be clear about what I built:

### Navigate Between Layers Like a Pro

- **Smooth Scrolling**: Scroll up over a node to gradually zoom in. Hit 220% and you automatically dive deeper!
- **Smooth Zoom Out**: Scroll down to zoom out. Reach 60% and pop back to the parent layer.
- **Quick Navigation**: Click a node to jump in, right-click to jump out.

### Home Button 🏠

- Always there in the top-left
- One click takes you back to the start

### Navigation Bubbles 🔵

- Shows everywhere you've been
- The current layer is highlighted in green
- Click any bubble to jump straight to that layer
- Smart history that makes sense

## 🎯 The Good Stuff

### Animations (This is where I went all-in!)

- Real-time zooming with smooth GSAP animations
- Layer transitions happen automatically when you hit zoom thresholds
- Everything runs at 60fps
- Nodes fade toward/from screen edges for that depth effect
- Colors flow naturally between layers
- Carefully tuned timing so nothing feels rushed or sluggish
- Animation lock prevents weird glitches
- Live zoom percentage so you know what's happening

### Code Quality (Future-you will thank present-you)

- TypeScript everywhere = fewer bugs
- Components are nicely separated so you can find stuff easily
- Comments explain the "why" not just the "what"
- Consistent naming conventions
- All the state is managed in one place
- ESLint keeps everything tidy

### Works Pretty Much Everywhere

**Browsers:**
- ✅ Chrome/Edge (v90+)
- ✅ Firefox (v88+)
- ✅ Safari (v14+)
- ✅ Mobile browsers too!

**Devices:**
- Desktop: Full experience with mouse precision
- Tablet: Touch-friendly
- Mobile: Adapted for smaller screens

**Tested on:**
- Windows 10/11
- macOS
- iOS 15+
- Android 11+

## � Project Structure (If You're Curious)

```
Visualli-ai-challenge/
├── src/
│   ├── components/
│   │   ├── CanvasLayer.tsx      # Where all the rendering happens
│   │   ├── Node.tsx              # Individual circle nodes
│   │   ├── LayerNavigator.tsx   # Navigation controls
│   │   ├── HomeButton.tsx       # (not used anymore)
│   │   └── NavigationPanel.tsx  # (not used anymore)
│   ├── utils/
│   │   └── gsapAnimations.ts    # All the animation magic
│   ├── data/
│   │   └── data.json            # Your layer data goes here
│   ├── App.tsx                  # Main component
│   ├── App.css                  # Styling
│   ├── main.tsx                 # Entry point
│   └── index.css                # Base styles
├── public/                       # Static stuff
├── package.json                  # Dependencies
├── vite.config.ts               # Vite setup
├── tsconfig.json                # TypeScript config
└── README.md                    # You are here!
```

## 🚀 What I Learned & Ideas for Later

### Performance Tricks I Used

1. Canvas is way faster than manipulating lots of HTML elements
2. That `isAnimating` flag? Super important to prevent animation chaos
3. Everything sizes dynamically based on your window
4. React-Konva is smart about only updating what changed

### Cool Ideas for Future Versions

- [ ] Pinch-to-zoom on touch devices (would be sweet!)
- [ ] Search bar to find specific nodes
- [ ] Export your current view as an image
- [ ] Keyboard shortcuts (arrow keys, ESC to go back, etc.)
- [ ] Let users control animation speed
- [ ] Dark mode toggle
- [ ] Load data from an API instead of a JSON file
- [ ] Undo/Redo buttons for navigation

## 🐛 Known Issues

None at the moment! But if you find something weird, let me know 😊

## 📄 License

MIT License - use it for whatever you want! Learning, commercial projects, experimenting - go for it.

---

**Made with ❤️ and lots of ☕ using React, TypeScript, Konva, and GSAP**

*P.S. - If you made it this far in the README, you're awesome! 🎉*

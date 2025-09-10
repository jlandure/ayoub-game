# 🐍 Snake Game

A modern, responsive Snake game built with Angular 17+ using TypeScript and the latest best practices.

## 🎮 Game Features

- **150×75 grid** game board for extended gameplay
- **Responsive design** that works on desktop and mobile
- **Progressive speed increase** as you eat more food
- **Advanced scoring system** with bonuses and achievements
- **High score tracking** with localStorage persistence
- **Beautiful UI** with CSS variables for easy theming
- **Smooth animations** and visual effects
- **Keyboard controls** with WASD and arrow key support
- **Game state management** with pause/resume functionality

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm 9+
- Angular CLI 17+

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd ayoub-game
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the development server**
```bash
npm start
```

4. **Open your browser**
Navigate to `http://localhost:4200`

## 🎯 How to Play

### Controls
- **Arrow Keys** or **WASD**: Move the snake
- **Space**: Pause/Resume the game
- **Enter**: Restart the game
- **Escape**: Start a new game

### Objective
- Control the snake to eat food (red squares)
- Each food eaten increases your score and snake length
- Avoid hitting the walls or the snake's own body
- Try to achieve the highest score possible!

### Scoring System
- **Base food score**: 10 points per food
- **Speed bonus**: Extra points for quick consecutive food eating
- **Length bonus**: More points as your snake gets longer
- **Survival bonus**: Additional points for longer game duration
- **Achievement bonuses**: Special rewards for milestones

## 🏗️ Architecture

### Component Structure
```
src/app/
├── components/
│   ├── game-board/      # 150×75 canvas-based game grid
│   ├── snake/           # Snake rendering and logic
│   ├── food/            # Food spawning and rendering
│   ├── score-display/   # Score, time, and statistics
│   ├── game-controls/   # Start, pause, restart buttons
│   └── game-over/       # End game screen with stats
├── services/
│   ├── game-coordinator.service.ts    # Master game coordinator
│   ├── game-state.service.ts          # Central state management
│   ├── keyboard-input.service.ts      # Input handling
│   ├── game-loop.service.ts           # Game timing and loops
│   ├── score.service.ts               # Scoring and achievements
│   └── collision-detection.service.ts # Collision logic
├── models/
│   ├── position.interface.ts          # Position coordinates
│   ├── direction.enum.ts              # Movement directions
│   ├── game-state.enum.ts             # Game states
│   ├── snake.interface.ts             # Snake data structure
│   └── game-config.interface.ts       # Game configuration
└── app.component.ts                   # Main app component
```

### Key Features

#### 🎨 **Theming System**
The game uses CSS variables for easy customization:
```scss
:root {
  --snake-head-color: #4ade80;
  --snake-body-color: #22c55e;
  --food-color: #ef4444;
  --game-bg-color: #1a1a2e;
  /* ... and many more */
}
```

#### 🎯 **Service Architecture**
- **GameCoordinatorService**: Orchestrates all game logic
- **GameStateService**: Manages game states and events
- **KeyboardInputService**: Handles all user input
- **GameLoopService**: Controls game timing and speed
- **ScoreService**: Advanced scoring with bonuses
- **CollisionDetectionService**: Comprehensive collision logic

#### 🎮 **Game States**
- `NotStarted`: Initial state, ready to play
- `Playing`: Active gameplay
- `Paused`: Game paused, can be resumed
- `GameOver`: Game ended, showing results

## 🛠️ Development

### Build Commands
```bash
# Development server
npm start

# Production build
npm run build

# Run tests
npm test

# Lint code
npm run lint
```

### Code Style
- TypeScript strict mode enabled
- Angular best practices followed
- Reactive programming with RxJS
- Comprehensive type safety
- Clean component architecture

## 🎨 Customization

### Changing Colors
Modify the CSS variables in `src/styles.scss`:
```scss
:root {
  --snake-head-color: #your-color;
  --food-color: #your-color;
  --game-bg-color: #your-color;
}
```

### Game Configuration
Update settings in `src/app/models/game-config.interface.ts`:
```typescript
export const GAME_CONFIG: GameConfig = {
  gridWidth: 150,        // Grid width
  gridHeight: 75,        // Grid height
  movementSpeed: 150,    // Snake speed (milliseconds)
  foodScoreValue: 10,    // Points per food
  initialSnakeLength: 3  // Starting snake length
};
```

## 📱 Browser Support

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🎉 Acknowledgments

- Built with Angular 17+ and TypeScript
- Inspired by the classic Snake game
- Modern web technologies and best practices
- Responsive design principles

---

**Enjoy playing Snake! 🐍✨**

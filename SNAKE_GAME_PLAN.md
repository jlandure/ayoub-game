# Snake Game Development Plan

## Project Overview
Classic Snake game built with Angular using latest best practices and modern development patterns.

## Game Specifications
- **Grid Dimensions**: 150 pts × 75 pts
- **Framework**: Angular (latest version)
- **Styling**: CSS Variables for easy theming
- **Architecture**: Component-based with separate TypeScript files

## Core Game Mechanics
1. **Snake Movement**: Continuous movement in four directions (up, down, left, right)
2. **Food System**: Random food spawning that increases snake length and score
3. **Collision Detection**: Game over on wall collision or self-collision
4. **Score System**: Points awarded for eating food
5. **Game States**: Playing, Paused, Game Over
6. **Controls**: Arrow keys for direction, Space for pause, Enter for restart

## Component Architecture

### 1. Core Components
- **AppComponent**: Main game container
- **GameBoardComponent**: 150×75 game grid renderer
- **SnakeComponent**: Snake segments visualization
- **FoodComponent**: Food item display
- **ScoreDisplayComponent**: Score and game stats
- **GameControlsComponent**: Start/Pause/Restart buttons
- **GameOverComponent**: Game over screen with restart option

### 2. Services (Separate TypeScript Files)
- **GameStateService**: Central game state management
- **SnakeMovementService**: Snake position and movement logic
- **FoodGenerationService**: Random food placement logic
- **CollisionDetectionService**: Wall and self-collision detection
- **ScoreService**: Score calculation and high score tracking
- **KeyboardInputService**: Keyboard event handling
- **GameLoopService**: Game timing and animation frame management

### 3. Models/Interfaces
- **Position Interface**: `{ x: number, y: number }`
- **GameState Enum**: `Playing | Paused | GameOver | NotStarted`
- **Direction Enum**: `Up | Down | Left | Right`
- **Snake Interface**: Array of Position objects
- **GameConfig Interface**: Game settings and constants

## Technical Implementation Details

### Game Grid System
- **Grid Size**: 150 columns × 75 rows
- **Cell Size**: Calculated responsively (viewport / grid dimensions)
- **Coordinate System**: Top-left origin (0,0) to bottom-right (149,74)

### Snake Mechanics
- **Initial Length**: 3 segments
- **Starting Position**: Center of the grid
- **Growth**: +1 segment per food consumed
- **Movement Speed**: Configurable (default: 150ms per move)

### Food System
- **Spawn Logic**: Random empty cell selection
- **Visual**: Distinct color/shape from snake
- **Collision**: Exact position match with snake head

### Collision Detection
1. **Wall Collision**: Head position outside grid boundaries
2. **Self Collision**: Head position matches any body segment
3. **Food Collision**: Head position matches food position

## File Structure
```
src/
├── app/
│   ├── components/
│   │   ├── game-board/
│   │   │   ├── game-board.component.ts
│   │   │   ├── game-board.component.html
│   │   │   └── game-board.component.scss
│   │   ├── snake/
│   │   │   ├── snake.component.ts
│   │   │   ├── snake.component.html
│   │   │   └── snake.component.scss
│   │   ├── food/
│   │   │   ├── food.component.ts
│   │   │   ├── food.component.html
│   │   │   └── food.component.scss
│   │   ├── score-display/
│   │   │   ├── score-display.component.ts
│   │   │   ├── score-display.component.html
│   │   │   └── score-display.component.scss
│   │   ├── game-controls/
│   │   │   ├── game-controls.component.ts
│   │   │   ├── game-controls.component.html
│   │   │   └── game-controls.component.scss
│   │   └── game-over/
│   │       ├── game-over.component.ts
│   │       ├── game-over.component.html
│   │       └── game-over.component.scss
│   ├── services/
│   │   ├── game-state.service.ts
│   │   ├── snake-movement.service.ts
│   │   ├── food-generation.service.ts
│   │   ├── collision-detection.service.ts
│   │   ├── score.service.ts
│   │   ├── keyboard-input.service.ts
│   │   └── game-loop.service.ts
│   ├── models/
│   │   ├── position.interface.ts
│   │   ├── game-state.enum.ts
│   │   ├── direction.enum.ts
│   │   ├── snake.interface.ts
│   │   └── game-config.interface.ts
│   ├── app.component.ts
│   ├── app.component.html
│   ├── app.component.scss
│   └── app.module.ts
└── styles/
    ├── variables.scss
    └── global.scss
```

## CSS Variables Theme System
```scss
:root {
  /* Game Board */
  --game-bg-color: #1a1a2e;
  --grid-line-color: #16213e;
  
  /* Snake */
  --snake-head-color: #4ade80;
  --snake-body-color: #22c55e;
  --snake-border-color: #166534;
  
  /* Food */
  --food-color: #ef4444;
  --food-glow-color: #fca5a5;
  
  /* UI Elements */
  --score-color: #f8fafc;
  --button-bg-color: #3b82f6;
  --button-hover-color: #2563eb;
  --game-over-bg: rgba(0, 0, 0, 0.8);
  
  /* Borders and Effects */
  --border-radius: 4px;
  --shadow-color: rgba(0, 0, 0, 0.3);
}
```

## Implementation Phases

### Phase 1: Project Setup & Core Structure
1. Initialize Angular project
2. Set up component and service structure
3. Create basic interfaces and enums
4. Implement CSS variable system

### Phase 2: Game Board & Basic Rendering
1. Create responsive game board grid
2. Implement position-based rendering system
3. Basic snake and food visualization

### Phase 3: Game Logic & Services
1. Snake movement mechanics
2. Food generation system
3. Collision detection
4. Score tracking

### Phase 4: User Interface & Controls
1. Keyboard input handling
2. Game controls (start/pause/restart)
3. Score display
4. Game over screen

### Phase 5: Polish & Optimization
1. Smooth animations
2. Visual effects
3. Responsive design
4. Performance optimization
5. Final testing

## Game Configuration
```typescript
export const GAME_CONFIG = {
  GRID_WIDTH: 150,
  GRID_HEIGHT: 75,
  INITIAL_SNAKE_LENGTH: 3,
  MOVEMENT_SPEED: 150, // milliseconds
  FOOD_SCORE_VALUE: 10,
  INITIAL_DIRECTION: Direction.Right
};
```

## Next Steps
1. Set up Angular project with latest CLI
2. Install dependencies and configure TypeScript
3. Create basic project structure
4. Implement core interfaces and enums
5. Begin with game board component implementation

---

*This plan provides a comprehensive roadmap for building a modern, maintainable Snake game using Angular best practices.*

import { Injectable, OnDestroy } from '@angular/core';
import { Subject, takeUntil, interval } from 'rxjs';
import { GameStateService } from './game-state.service';
import { KeyboardInputService } from './keyboard-input.service';
import { GameLoopService } from './game-loop.service';
import { ScoreService } from './score.service';
import { CollisionDetectionService } from './collision-detection.service';
import { GameState, Position, Direction, GAME_CONFIG } from '../models';

@Injectable({
  providedIn: 'root'
})
export class GameCoordinatorService implements OnDestroy {
  private destroy$ = new Subject<void>();
  
  // Game state
  private snake: Position[] = [];
  private snakeDirection: Direction = GAME_CONFIG.initialDirection;
  private nextDirection: Direction | null = null;
  private foodPosition: Position | null = null;
  
  // Game loop
  private gameLoopInterval: any;
  private isGameRunning = false;

  constructor(
    private gameStateService: GameStateService,
    private keyboardInputService: KeyboardInputService,
    private gameLoopService: GameLoopService,
    private scoreService: ScoreService,
    private collisionDetectionService: CollisionDetectionService
  ) {
    this.initializeServices();
  }

  private initializeServices(): void {
    // Subscribe to keyboard input
    this.keyboardInputService.directionChange$
      .pipe(takeUntil(this.destroy$))
      .subscribe(direction => this.handleDirectionChange(direction));

    this.keyboardInputService.pauseToggle$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.togglePause());

    this.keyboardInputService.restartGame$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.restartGame());

    this.keyboardInputService.startGame$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.startGame());

    // Subscribe to game state changes
    this.gameStateService.gameState$
      .pipe(takeUntil(this.destroy$))
      .subscribe(state => this.handleGameStateChange(state));

    // Subscribe to game start events
    this.gameStateService.gameStart$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.initializeGameSession());

    // Subscribe to game reset events
    this.gameStateService.gameReset$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.resetGameSession());

    // Subscribe to game loop ticks
    this.gameLoopService.gameTick$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.updateGame());
  }

  // Game control methods
  startGame(): void {
    if (this.gameStateService.getCurrentState() === GameState.NotStarted) {
      this.gameStateService.startGame();
    }
  }

  togglePause(): void {
    const currentState = this.gameStateService.getCurrentState();
    if (currentState === GameState.Playing) {
      this.gameStateService.pauseGame();
    } else if (currentState === GameState.Paused) {
      this.gameStateService.resumeGame();
    }
  }

  restartGame(): void {
    this.gameStateService.restartGame();
  }

  resetGame(): void {
    this.gameStateService.resetToInitial();
  }

  // Game initialization
  private initializeGameSession(): void {
    this.initializeSnake();
    this.spawnFood();
    this.scoreService.initializeGame();
    this.snakeDirection = GAME_CONFIG.initialDirection;
    this.nextDirection = null;
  }

  private resetGameSession(): void {
    this.snake = [];
    this.foodPosition = null;
    this.snakeDirection = GAME_CONFIG.initialDirection;
    this.nextDirection = null;
    this.isGameRunning = false;
  }

  private initializeSnake(): void {
    this.snake = [];
    const centerX = Math.floor(GAME_CONFIG.gridWidth / 2);
    const centerY = Math.floor(GAME_CONFIG.gridHeight / 2);

    // Create initial snake segments
    for (let i = 0; i < GAME_CONFIG.initialSnakeLength; i++) {
      this.snake.push({
        x: centerX - i,
        y: centerY
      });
    }

    this.gameStateService.updateSnakeLength(this.snake.length);
  }

  private spawnFood(): void {
    const emptyPosition = this.collisionDetectionService.findRandomEmptyPosition(this.snake);
    if (emptyPosition) {
      this.foodPosition = emptyPosition;
    } else {
      // Game is won (board full) - extremely rare case
      this.gameStateService.endGame();
    }
  }

  // Game loop update
  private updateGame(): void {
    if (!this.gameStateService.isGameActive()) {
      return;
    }

    // Apply queued direction change
    if (this.nextDirection && this.isValidDirectionChange(this.nextDirection)) {
      this.snakeDirection = this.nextDirection;
      this.nextDirection = null;
    }

    // Calculate new head position
    const currentHead = this.snake[0];
    const newHead = this.calculateNewHeadPosition(currentHead, this.snakeDirection);

    // Check for collisions
    if (this.checkCollisions(newHead)) {
      this.endGame();
      return;
    }

    // Move snake
    this.snake.unshift(newHead);

    // Check food collision
    if (this.foodPosition && this.collisionDetectionService.checkFoodCollision(newHead, this.foodPosition)) {
      this.handleFoodEaten();
    } else {
      // Remove tail if no food eaten
      this.snake.pop();
    }

    // Update game state
    this.gameStateService.updateSnakeLength(this.snake.length);
  }

  private calculateNewHeadPosition(head: Position, direction: Direction): Position {
    const newHead = { ...head };

    switch (direction) {
      case Direction.Up:
        newHead.y--;
        break;
      case Direction.Down:
        newHead.y++;
        break;
      case Direction.Left:
        newHead.x--;
        break;
      case Direction.Right:
        newHead.x++;
        break;
    }

    return newHead;
  }

  private checkCollisions(newHeadPosition: Position): boolean {
    // Check wall collision
    if (this.collisionDetectionService.checkWallCollision(newHeadPosition)) {
      return true;
    }

    // Check self collision
    if (this.collisionDetectionService.isPositionOccupiedBySnake(newHeadPosition, this.snake)) {
      return true;
    }

    return false;
  }

  private handleFoodEaten(): void {
    if (!this.foodPosition) return;

    // Award score
    this.scoreService.awardFoodScore(this.foodPosition);
    
    // Report to game state service
    this.gameStateService.reportFoodEaten(this.foodPosition);

    // Spawn new food
    this.spawnFood();
  }

  private endGame(): void {
    this.isGameRunning = false;
    this.gameStateService.endGame();
  }

  // Direction handling
  private handleDirectionChange(newDirection: Direction): void {
    if (this.isValidDirectionChange(newDirection)) {
      this.nextDirection = newDirection;
    }
  }

  private isValidDirectionChange(newDirection: Direction): boolean {
    // Can't reverse direction
    const oppositeDirections = {
      [Direction.Up]: Direction.Down,
      [Direction.Down]: Direction.Up,
      [Direction.Left]: Direction.Right,
      [Direction.Right]: Direction.Left
    };

    return oppositeDirections[this.snakeDirection] !== newDirection;
  }

  // Game state change handler
  private handleGameStateChange(state: GameState): void {
    switch (state) {
      case GameState.Playing:
        this.isGameRunning = true;
        break;
      case GameState.Paused:
      case GameState.GameOver:
      case GameState.NotStarted:
        this.isGameRunning = false;
        break;
    }
  }

  // Public getters for components
  getSnake(): Position[] {
    return [...this.snake];
  }

  getFoodPosition(): Position | null {
    return this.foodPosition ? { ...this.foodPosition } : null;
  }

  getCurrentDirection(): Direction {
    return this.snakeDirection;
  }

  getGameStats(): {
    snake: Position[];
    food: Position | null;
    direction: Direction;
    isRunning: boolean;
  } {
    return {
      snake: this.getSnake(),
      food: this.getFoodPosition(),
      direction: this.getCurrentDirection(),
      isRunning: this.isGameRunning
    };
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    
    if (this.gameLoopInterval) {
      clearInterval(this.gameLoopInterval);
    }
  }
}

import { Injectable } from '@angular/core';
import { Subject, Observable, interval, Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { GameState, GAME_CONFIG } from '../models';
import { GameStateService } from './game-state.service';

@Injectable({
  providedIn: 'root'
})
export class GameLoopService {
  // Game loop events
  private gameTickSubject = new Subject<number>();
  public gameTick$ = this.gameTickSubject.asObservable();

  private renderRequestSubject = new Subject<void>();
  public renderRequest$ = this.renderRequestSubject.asObservable();

  // Internal state
  private gameLoopSubscription?: Subscription;
  private currentTickCount = 0;
  private isRunning = false;
  private currentSpeed = GAME_CONFIG.movementSpeed;
  private speedMultiplier = 1;

  // Performance tracking
  private lastTickTime = 0;
  private frameCount = 0;
  private fps = 0;
  private fpsUpdateTime = 0;

  constructor(private gameStateService: GameStateService) {
    this.initializeGameLoop();
  }

  private initializeGameLoop(): void {
    // Subscribe to game state changes
    this.gameStateService.gameState$.subscribe(state => {
      switch (state) {
        case GameState.Playing:
          this.startGameLoop();
          break;
        case GameState.Paused:
        case GameState.GameOver:
        case GameState.NotStarted:
          this.stopGameLoop();
          break;
      }
    });

    // Subscribe to game reset events
    this.gameStateService.gameReset$.subscribe(() => {
      this.resetGameLoop();
    });

    // Subscribe to food eaten events to potentially increase speed
    this.gameStateService.foodEaten$.subscribe(() => {
      this.updateGameSpeed();
    });
  }

  // Start the game loop
  private startGameLoop(): void {
    if (this.isRunning) {
      return;
    }

    this.isRunning = true;
    this.lastTickTime = performance.now();
    this.fpsUpdateTime = this.lastTickTime;

    this.gameLoopSubscription = interval(this.currentSpeed).pipe(
      filter(() => this.gameStateService.isGameActive())
    ).subscribe(() => {
      this.gameTick();
    });
  }

  // Stop the game loop
  private stopGameLoop(): void {
    if (!this.isRunning) {
      return;
    }

    this.isRunning = false;
    if (this.gameLoopSubscription) {
      this.gameLoopSubscription.unsubscribe();
      this.gameLoopSubscription = undefined;
    }
  }

  // Execute one game tick
  private gameTick(): void {
    const currentTime = performance.now();
    this.updateFPS(currentTime);

    this.currentTickCount++;
    this.gameTickSubject.next(this.currentTickCount);
    
    // Request render update
    this.renderRequestSubject.next();

    this.lastTickTime = currentTime;
  }

  // Update game speed based on score/progress
  private updateGameSpeed(): void {
    const foodEaten = this.gameStateService.getFoodEatenCount();
    
    // Increase speed every 5 food items eaten, but cap the increase
    const speedIncrease = Math.floor(foodEaten / 5);
    const maxSpeedIncrease = 10; // Don't let it get too fast
    
    this.speedMultiplier = 1 + Math.min(speedIncrease * 0.1, maxSpeedIncrease * 0.1);
    this.currentSpeed = Math.max(
      GAME_CONFIG.movementSpeed / this.speedMultiplier,
      50 // Minimum speed (fastest possible)
    );

    // Restart game loop with new speed if currently running
    if (this.isRunning) {
      this.stopGameLoop();
      this.startGameLoop();
    }
  }

  // Reset game loop state
  private resetGameLoop(): void {
    this.stopGameLoop();
    this.currentTickCount = 0;
    this.speedMultiplier = 1;
    this.currentSpeed = GAME_CONFIG.movementSpeed;
    this.frameCount = 0;
    this.fps = 0;
  }

  // Update FPS counter
  private updateFPS(currentTime: number): void {
    this.frameCount++;
    
    if (currentTime - this.fpsUpdateTime >= 1000) { // Update every second
      this.fps = Math.round((this.frameCount * 1000) / (currentTime - this.fpsUpdateTime));
      this.frameCount = 0;
      this.fpsUpdateTime = currentTime;
    }
  }

  // Public methods
  
  // Get current tick count
  getCurrentTick(): number {
    return this.currentTickCount;
  }

  // Get current game speed
  getCurrentSpeed(): number {
    return this.currentSpeed;
  }

  // Get speed multiplier
  getSpeedMultiplier(): number {
    return this.speedMultiplier;
  }

  // Get current FPS
  getCurrentFPS(): number {
    return this.fps;
  }

  // Check if game loop is running
  isGameLoopRunning(): boolean {
    return this.isRunning;
  }

  // Manually trigger a single tick (useful for testing)
  forceTick(): void {
    if (this.gameStateService.isGameActive()) {
      this.gameTick();
    }
  }

  // Manually request render update
  requestRender(): void {
    this.renderRequestSubject.next();
  }

  // Set custom game speed (for difficulty settings)
  setCustomSpeed(speed: number): void {
    if (speed < 50 || speed > 1000) {
      console.warn('Game speed should be between 50-1000ms');
      return;
    }

    this.currentSpeed = speed;
    
    // Restart loop with new speed if running
    if (this.isRunning) {
      this.stopGameLoop();
      this.startGameLoop();
    }
  }

  // Reset speed to default
  resetSpeed(): void {
    this.currentSpeed = GAME_CONFIG.movementSpeed;
    this.speedMultiplier = 1;
    
    if (this.isRunning) {
      this.stopGameLoop();
      this.startGameLoop();
    }
  }

  // Get game performance stats
  getPerformanceStats(): {
    fps: number;
    tickCount: number;
    speed: number;
    speedMultiplier: number;
    isRunning: boolean;
  } {
    return {
      fps: this.fps,
      tickCount: this.currentTickCount,
      speed: this.currentSpeed,
      speedMultiplier: this.speedMultiplier,
      isRunning: this.isRunning
    };
  }

  // Pause the game loop (different from stopping - preserves state)
  pauseLoop(): void {
    if (this.gameLoopSubscription) {
      this.gameLoopSubscription.unsubscribe();
      this.gameLoopSubscription = undefined;
    }
    this.isRunning = false;
  }

  // Resume the game loop
  resumeLoop(): void {
    if (!this.isRunning && this.gameStateService.isGameActive()) {
      this.startGameLoop();
    }
  }

  // Calculate time since last tick
  getTimeSinceLastTick(): number {
    return performance.now() - this.lastTickTime;
  }

  // Get estimated next tick time
  getNextTickTime(): number {
    return this.lastTickTime + this.currentSpeed;
  }

  // Cleanup
  ngOnDestroy(): void {
    this.stopGameLoop();
  }
}

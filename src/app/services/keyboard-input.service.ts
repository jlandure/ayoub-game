import { Injectable } from '@angular/core';
import { Subject, Observable, fromEvent } from 'rxjs';
import { filter, map, distinctUntilChanged } from 'rxjs/operators';
import { Direction } from '../models';

@Injectable({
  providedIn: 'root'
})
export class KeyboardInputService {
  // Direction change events
  private directionChangeSubject = new Subject<Direction>();
  public directionChange$ = this.directionChangeSubject.asObservable();

  // Game control events
  private pauseToggleSubject = new Subject<void>();
  public pauseToggle$ = this.pauseToggleSubject.asObservable();

  private restartGameSubject = new Subject<void>();
  public restartGame$ = this.restartGameSubject.asObservable();

  private startGameSubject = new Subject<void>();
  public startGame$ = this.startGameSubject.asObservable();

  // Key state tracking
  private pressedKeys = new Set<string>();
  private lastDirection: Direction | null = null;

  // Keyboard event subscription
  private keyboardSubscription?: any;

  constructor() {
    this.initializeKeyboardListeners();
  }

  private initializeKeyboardListeners(): void {
    // Listen for keydown events
    this.keyboardSubscription = fromEvent<KeyboardEvent>(document, 'keydown')
      .pipe(
        filter(event => this.isValidGameKey(event.key)),
        map(event => {
          event.preventDefault();
          return event;
        })
      )
      .subscribe(event => {
        this.handleKeyPress(event.key);
      });

    // Listen for keyup events to track key releases
    fromEvent<KeyboardEvent>(document, 'keyup')
      .subscribe(event => {
        this.pressedKeys.delete(event.key);
      });
  }

  private isValidGameKey(key: string): boolean {
    const validKeys = [
      'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
      'w', 'W', 'a', 'A', 's', 'S', 'd', 'D',
      ' ', 'Enter', 'Escape'
    ];
    return validKeys.includes(key);
  }

  private handleKeyPress(key: string): void {
    // Prevent key repeat
    if (this.pressedKeys.has(key)) {
      return;
    }
    this.pressedKeys.add(key);

    switch (key) {
      // Arrow keys for direction
      case 'ArrowUp':
      case 'w':
      case 'W':
        this.handleDirectionChange(Direction.Up);
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        this.handleDirectionChange(Direction.Down);
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        this.handleDirectionChange(Direction.Left);
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        this.handleDirectionChange(Direction.Right);
        break;
      
      // Game controls
      case ' ': // Space for pause/resume
        this.pauseToggleSubject.next();
        break;
      case 'Enter': // Enter for restart
        this.restartGameSubject.next();
        break;
      case 'Escape': // Escape for start game
        this.startGameSubject.next();
        break;
    }
  }

  private handleDirectionChange(newDirection: Direction): void {
    // Only emit if direction actually changed
    if (this.lastDirection !== newDirection) {
      this.lastDirection = newDirection;
      this.directionChangeSubject.next(newDirection);
    }
  }

  // Public methods for manual direction control (if needed for touch/click controls)
  changeDirection(direction: Direction): void {
    this.handleDirectionChange(direction);
  }

  triggerPauseToggle(): void {
    this.pauseToggleSubject.next();
  }

  triggerRestart(): void {
    this.restartGameSubject.next();
  }

  triggerStart(): void {
    this.startGameSubject.next();
  }

  // Get current direction (useful for components)
  getCurrentDirection(): Direction | null {
    return this.lastDirection;
  }

  // Reset direction tracking
  resetDirection(): void {
    this.lastDirection = null;
  }

  // Check if a specific key is currently pressed
  isKeyPressed(key: string): boolean {
    return this.pressedKeys.has(key);
  }

  // Get all currently pressed keys
  getPressedKeys(): Set<string> {
    return new Set(this.pressedKeys);
  }

  // Clear all pressed keys (useful for game reset)
  clearPressedKeys(): void {
    this.pressedKeys.clear();
  }

  // Enable/disable keyboard input (useful for menus or paused states)
  private inputEnabled = true;

  setInputEnabled(enabled: boolean): void {
    this.inputEnabled = enabled;
    if (!enabled) {
      this.clearPressedKeys();
    }
  }

  isInputEnabled(): boolean {
    return this.inputEnabled;
  }

  // Method to get direction from key code (helper for other components)
  getDirectionFromKey(key: string): Direction | null {
    switch (key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        return Direction.Up;
      case 'ArrowDown':
      case 's':
      case 'S':
        return Direction.Down;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        return Direction.Left;
      case 'ArrowRight':
      case 'd':
      case 'D':
        return Direction.Right;
      default:
        return null;
    }
  }

  // Get helpful key instructions
  getKeyInstructions(): string[] {
    return [
      '↑ ↓ ← → or WASD: Move snake',
      'Space: Pause/Resume game',
      'Enter: Restart game',
      'Escape: Start new game'
    ];
  }

  // Cleanup
  ngOnDestroy(): void {
    if (this.keyboardSubscription) {
      this.keyboardSubscription.unsubscribe();
    }
  }
}

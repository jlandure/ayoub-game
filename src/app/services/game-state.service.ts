import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject, interval, Subscription } from 'rxjs';
import { GameState, Position, Direction, GAME_CONFIG } from '../models';

@Injectable({
  providedIn: 'root'
})
export class GameStateService {
  // Game state observables
  private gameStateSubject = new BehaviorSubject<GameState>(GameState.NotStarted);
  public gameState$ = this.gameStateSubject.asObservable();

  private scoreSubject = new BehaviorSubject<number>(0);
  public score$ = this.scoreSubject.asObservable();

  private highScoreSubject = new BehaviorSubject<number>(0);
  public highScore$ = this.highScoreSubject.asObservable();

  private gameTimeSubject = new BehaviorSubject<number>(0);
  public gameTime$ = this.gameTimeSubject.asObservable();

  private snakeLengthSubject = new BehaviorSubject<number>(GAME_CONFIG.initialSnakeLength);
  public snakeLength$ = this.snakeLengthSubject.asObservable();

  // Game events
  private gameOverSubject = new Subject<{
    finalScore: number;
    snakeLength: number;
    gameTime: number;
    isNewHighScore: boolean;
  }>();
  public gameOver$ = this.gameOverSubject.asObservable();

  private foodEatenSubject = new Subject<{
    position: Position;
    scoreGained: number;
  }>();
  public foodEaten$ = this.foodEatenSubject.asObservable();

  private gameStartSubject = new Subject<void>();
  public gameStart$ = this.gameStartSubject.asObservable();

  private gameResetSubject = new Subject<void>();
  public gameReset$ = this.gameResetSubject.asObservable();

  // Internal state
  private currentScore = 0;
  private currentHighScore = 0;
  private currentGameTime = 0;
  private currentSnakeLength = GAME_CONFIG.initialSnakeLength;
  private gameStartTime = 0;
  private gameLoopSubscription?: Subscription;
  private timeUpdateSubscription?: Subscription;

  private readonly localStorageKey = 'snakeGameHighScore';

  constructor() {
    this.loadHighScore();
  }

  // Game control methods
  startGame(): void {
    if (this.gameStateSubject.value !== GameState.NotStarted) {
      return;
    }

    this.resetGameData();
    this.gameStateSubject.next(GameState.Playing);
    this.gameStartTime = Date.now();
    this.startTimeTracking();
    this.gameStartSubject.next();
  }

  pauseGame(): void {
    if (this.gameStateSubject.value !== GameState.Playing) {
      return;
    }

    this.gameStateSubject.next(GameState.Paused);
    this.stopTimeTracking();
  }

  resumeGame(): void {
    if (this.gameStateSubject.value !== GameState.Paused) {
      return;
    }

    this.gameStateSubject.next(GameState.Playing);
    this.gameStartTime = Date.now() - (this.currentGameTime * 1000);
    this.startTimeTracking();
  }

  restartGame(): void {
    this.stopTimeTracking();
    this.resetGameData();
    this.gameStateSubject.next(GameState.Playing);
    this.gameStartTime = Date.now();
    this.startTimeTracking();
    this.gameResetSubject.next();
    this.gameStartSubject.next();
  }

  endGame(): void {
    this.stopTimeTracking();
    this.gameStateSubject.next(GameState.GameOver);
    
    const isNewHighScore = this.currentScore > this.currentHighScore;
    if (isNewHighScore) {
      this.currentHighScore = this.currentScore;
      this.highScoreSubject.next(this.currentHighScore);
      this.saveHighScore();
    }

    this.gameOverSubject.next({
      finalScore: this.currentScore,
      snakeLength: this.currentSnakeLength,
      gameTime: this.currentGameTime,
      isNewHighScore
    });
  }

  resetToInitial(): void {
    this.stopTimeTracking();
    this.resetGameData();
    this.gameStateSubject.next(GameState.NotStarted);
    this.gameResetSubject.next();
  }

  // Score management
  addScore(points: number): void {
    this.currentScore += points;
    this.scoreSubject.next(this.currentScore);
  }

  updateSnakeLength(length: number): void {
    this.currentSnakeLength = length;
    this.snakeLengthSubject.next(this.currentSnakeLength);
  }

  reportFoodEaten(position: Position): void {
    const scoreGained = GAME_CONFIG.foodScoreValue;
    this.addScore(scoreGained);
    this.foodEatenSubject.next({
      position,
      scoreGained
    });
  }

  // State getters
  getCurrentState(): GameState {
    return this.gameStateSubject.value;
  }

  getCurrentScore(): number {
    return this.currentScore;
  }

  getCurrentHighScore(): number {
    return this.currentHighScore;
  }

  getCurrentGameTime(): number {
    return this.currentGameTime;
  }

  getCurrentSnakeLength(): number {
    return this.currentSnakeLength;
  }

  isGameActive(): boolean {
    return this.gameStateSubject.value === GameState.Playing;
  }

  isGamePaused(): boolean {
    return this.gameStateSubject.value === GameState.Paused;
  }

  isGameOver(): boolean {
    return this.gameStateSubject.value === GameState.GameOver;
  }

  canPause(): boolean {
    return this.gameStateSubject.value === GameState.Playing;
  }

  canResume(): boolean {
    return this.gameStateSubject.value === GameState.Paused;
  }

  // Private methods
  private resetGameData(): void {
    this.currentScore = 0;
    this.currentGameTime = 0;
    this.currentSnakeLength = GAME_CONFIG.initialSnakeLength;
    this.scoreSubject.next(this.currentScore);
    this.gameTimeSubject.next(this.currentGameTime);
    this.snakeLengthSubject.next(this.currentSnakeLength);
  }

  private startTimeTracking(): void {
    this.timeUpdateSubscription = interval(1000).subscribe(() => {
      if (this.gameStateSubject.value === GameState.Playing) {
        this.currentGameTime = Math.floor((Date.now() - this.gameStartTime) / 1000);
        this.gameTimeSubject.next(this.currentGameTime);
      }
    });
  }

  private stopTimeTracking(): void {
    if (this.timeUpdateSubscription) {
      this.timeUpdateSubscription.unsubscribe();
      this.timeUpdateSubscription = undefined;
    }
  }

  private loadHighScore(): void {
    try {
      const savedHighScore = localStorage.getItem(this.localStorageKey);
      if (savedHighScore) {
        this.currentHighScore = parseInt(savedHighScore, 10) || 0;
        this.highScoreSubject.next(this.currentHighScore);
      }
    } catch (error) {
      console.warn('Could not load high score from localStorage:', error);
    }
  }

  private saveHighScore(): void {
    try {
      localStorage.setItem(this.localStorageKey, this.currentHighScore.toString());
    } catch (error) {
      console.warn('Could not save high score to localStorage:', error);
    }
  }

  // Game statistics
  getFoodEatenCount(): number {
    return this.currentSnakeLength - GAME_CONFIG.initialSnakeLength;
  }

  getScorePerMinute(): number {
    if (this.currentGameTime === 0) return 0;
    return Math.round((this.currentScore / this.currentGameTime) * 60);
  }

  getGameDuration(): string {
    const minutes = Math.floor(this.currentGameTime / 60);
    const seconds = this.currentGameTime % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  // Cleanup
  ngOnDestroy(): void {
    this.stopTimeTracking();
    if (this.gameLoopSubscription) {
      this.gameLoopSubscription.unsubscribe();
    }
  }
}

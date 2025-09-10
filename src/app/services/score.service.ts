import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { GAME_CONFIG, Position } from '../models';

@Injectable({
  providedIn: 'root'
})
export class ScoreService {
  // Score observables
  private currentScoreSubject = new BehaviorSubject<number>(0);
  public currentScore$ = this.currentScoreSubject.asObservable();

  private highScoreSubject = new BehaviorSubject<number>(0);
  public highScore$ = this.highScoreSubject.asObservable();

  private totalFoodEatenSubject = new BehaviorSubject<number>(0);
  public totalFoodEaten$ = this.totalFoodEatenSubject.asObservable();

  // Score events
  private scoreIncrementSubject = new Subject<{
    amount: number;
    reason: string;
    position?: Position;
  }>();
  public scoreIncrement$ = this.scoreIncrementSubject.asObservable();

  private highScoreAchievedSubject = new Subject<{
    newHighScore: number;
    previousHighScore: number;
  }>();
  public highScoreAchieved$ = this.highScoreAchievedSubject.asObservable();

  private bonusScoreSubject = new Subject<{
    amount: number;
    reason: string;
    multiplier?: number;
  }>();
  public bonusScore$ = this.bonusScoreSubject.asObservable();

  // Internal state
  private currentScore = 0;
  private currentHighScore = 0;
  private totalFoodEaten = 0;
  private gameStartTime = 0;
  private consecutiveFoodEaten = 0;
  private lastFoodEatenTime = 0;

  // Scoring constants
  private readonly BASE_FOOD_SCORE = GAME_CONFIG.foodScoreValue;
  private readonly SPEED_BONUS_THRESHOLD = 3000; // 3 seconds
  private readonly CONSECUTIVE_BONUS_THRESHOLD = 5;
  private readonly TIME_BONUS_MULTIPLIER = 0.1;

  private readonly localStorageKey = 'snakeGameHighScore';

  constructor() {
    this.loadHighScore();
  }

  // Initialize scoring for a new game
  initializeGame(): void {
    this.currentScore = 0;
    this.totalFoodEaten = 0;
    this.consecutiveFoodEaten = 0;
    this.gameStartTime = Date.now();
    this.lastFoodEatenTime = 0;
    
    this.currentScoreSubject.next(this.currentScore);
    this.totalFoodEatenSubject.next(this.totalFoodEaten);
  }

  // Award score for eating food
  awardFoodScore(position: Position): number {
    const currentTime = Date.now();
    let totalScore = this.BASE_FOOD_SCORE;
    let bonusReasons: string[] = [];

    // Base food score
    this.addScore(this.BASE_FOOD_SCORE, 'Food eaten', position);

    // Speed bonus (if eaten quickly after previous food)
    if (this.lastFoodEatenTime > 0) {
      const timeSinceLastFood = currentTime - this.lastFoodEatenTime;
      if (timeSinceLastFood < this.SPEED_BONUS_THRESHOLD) {
        const speedBonus = Math.round(this.BASE_FOOD_SCORE * 0.5);
        this.addBonusScore(speedBonus, 'Speed bonus');
        totalScore += speedBonus;
        bonusReasons.push('Speed bonus');
      }
    }

    // Consecutive food bonus
    this.consecutiveFoodEaten++;
    if (this.consecutiveFoodEaten >= this.CONSECUTIVE_BONUS_THRESHOLD && 
        this.consecutiveFoodEaten % this.CONSECUTIVE_BONUS_THRESHOLD === 0) {
      const consecutiveBonus = Math.round(
        this.BASE_FOOD_SCORE * (this.consecutiveFoodEaten / this.CONSECUTIVE_BONUS_THRESHOLD)
      );
      this.addBonusScore(consecutiveBonus, `${this.consecutiveFoodEaten} food streak`);
      totalScore += consecutiveBonus;
      bonusReasons.push(`${this.consecutiveFoodEaten} food streak`);
    }

    // Length bonus (more score as snake gets longer)
    const snakeLength = this.totalFoodEaten + GAME_CONFIG.initialSnakeLength;
    if (snakeLength >= 10) {
      const lengthBonusMultiplier = Math.floor(snakeLength / 10) * 0.1;
      const lengthBonus = Math.round(this.BASE_FOOD_SCORE * lengthBonusMultiplier);
      this.addBonusScore(lengthBonus, 'Length bonus');
      totalScore += lengthBonus;
      bonusReasons.push('Length bonus');
    }

    // Time survival bonus (bonus for surviving longer)
    const gameTimeSeconds = Math.floor((currentTime - this.gameStartTime) / 1000);
    if (gameTimeSeconds >= 60) { // After 1 minute
      const timeBonus = Math.round(gameTimeSeconds * this.TIME_BONUS_MULTIPLIER);
      this.addBonusScore(timeBonus, 'Survival bonus');
      totalScore += timeBonus;
      bonusReasons.push('Survival bonus');
    }

    this.totalFoodEaten++;
    this.totalFoodEatenSubject.next(this.totalFoodEaten);
    this.lastFoodEatenTime = currentTime;

    return totalScore;
  }

  // Add score with reason
  private addScore(amount: number, reason: string, position?: Position): void {
    this.currentScore += amount;
    this.currentScoreSubject.next(this.currentScore);
    
    this.scoreIncrementSubject.next({
      amount,
      reason,
      position
    });

    // Check for new high score
    if (this.currentScore > this.currentHighScore) {
      const previousHighScore = this.currentHighScore;
      this.currentHighScore = this.currentScore;
      this.highScoreSubject.next(this.currentHighScore);
      this.saveHighScore();
      
      this.highScoreAchievedSubject.next({
        newHighScore: this.currentHighScore,
        previousHighScore
      });
    }
  }

  // Add bonus score
  private addBonusScore(amount: number, reason: string, multiplier?: number): void {
    this.currentScore += amount;
    this.currentScoreSubject.next(this.currentScore);
    
    this.bonusScoreSubject.next({
      amount,
      reason,
      multiplier
    });
  }

  // Award special achievement scores
  awardAchievementScore(achievementName: string, multiplier: number = 1): number {
    const achievementScores: { [key: string]: number } = {
      'first_food': 50,
      'speed_demon': 100,
      'long_snake': 200,
      'survivor': 150,
      'perfect_game': 500,
      'century_club': 1000 // 100+ food eaten
    };

    const baseScore = achievementScores[achievementName] || 100;
    const finalScore = Math.round(baseScore * multiplier);
    
    this.addBonusScore(finalScore, `Achievement: ${achievementName}`, multiplier);
    return finalScore;
  }

  // Calculate final game score with end-game bonuses
  calculateFinalScore(gameTimeSeconds: number, snakeLength: number): number {
    let finalScore = this.currentScore;

    // Survival time bonus
    if (gameTimeSeconds >= 300) { // 5 minutes
      const survivalBonus = Math.round(gameTimeSeconds * 2);
      this.addBonusScore(survivalBonus, 'Long survival bonus');
      finalScore += survivalBonus;
    }

    // Final length bonus
    if (snakeLength >= 50) {
      const finalLengthBonus = snakeLength * 10;
      this.addBonusScore(finalLengthBonus, 'Final length bonus');
      finalScore += finalLengthBonus;
    }

    // Perfect game bonus (no missed opportunities)
    const efficiency = this.calculateGameEfficiency(gameTimeSeconds);
    if (efficiency >= 0.9) {
      const perfectBonus = Math.round(this.currentScore * 0.2);
      this.addBonusScore(perfectBonus, 'Perfect efficiency bonus');
      finalScore += perfectBonus;
    }

    return finalScore;
  }

  // Calculate game efficiency
  private calculateGameEfficiency(gameTimeSeconds: number): number {
    if (gameTimeSeconds === 0) return 0;
    
    // Rough calculation: food eaten per minute vs potential
    const foodPerMinute = (this.totalFoodEaten / gameTimeSeconds) * 60;
    const potentialFoodPerMinute = 15; // Estimated maximum
    
    return Math.min(foodPerMinute / potentialFoodPerMinute, 1);
  }

  // Get current statistics
  getCurrentStats(): {
    score: number;
    highScore: number;
    foodEaten: number;
    consecutiveFood: number;
    efficiency: number;
  } {
    const gameTimeSeconds = Math.floor((Date.now() - this.gameStartTime) / 1000);
    
    return {
      score: this.currentScore,
      highScore: this.currentHighScore,
      foodEaten: this.totalFoodEaten,
      consecutiveFood: this.consecutiveFoodEaten,
      efficiency: this.calculateGameEfficiency(gameTimeSeconds)
    };
  }

  // Score multiplier based on game difficulty/speed
  getScoreMultiplier(gameSpeed: number): number {
    const baseSpeed = GAME_CONFIG.movementSpeed;
    const speedRatio = baseSpeed / gameSpeed;
    return Math.max(1, speedRatio * 0.5 + 0.5); // 0.5x to 1.5x multiplier
  }

  // Reset consecutive counter (when game is paused or snake hits wall)
  resetConsecutiveCounter(): void {
    this.consecutiveFoodEaten = 0;
  }

  // Load high score from localStorage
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

  // Save high score to localStorage
  private saveHighScore(): void {
    try {
      localStorage.setItem(this.localStorageKey, this.currentHighScore.toString());
    } catch (error) {
      console.warn('Could not save high score to localStorage:', error);
    }
  }

  // Getters
  getCurrentScore(): number {
    return this.currentScore;
  }

  getHighScore(): number {
    return this.currentHighScore;
  }

  getTotalFoodEaten(): number {
    return this.totalFoodEaten;
  }

  getConsecutiveFoodEaten(): number {
    return this.consecutiveFoodEaten;
  }

  // Clear high score (for testing)
  clearHighScore(): void {
    this.currentHighScore = 0;
    this.highScoreSubject.next(this.currentHighScore);
    try {
      localStorage.removeItem(this.localStorageKey);
    } catch (error) {
      console.warn('Could not clear high score from localStorage:', error);
    }
  }
}

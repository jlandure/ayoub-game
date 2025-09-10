import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { GAME_CONFIG } from '../../models';

@Component({
  selector: 'app-score-display',
  templateUrl: './score-display.component.html',
  styleUrls: ['./score-display.component.scss']
})
export class ScoreDisplayComponent implements OnInit, OnDestroy {
  @Input() currentScore: number = 0;
  @Input() highScore: number = 0;
  @Input() snakeLength: number = GAME_CONFIG.initialSnakeLength;
  @Input() gameTime: number = 0; // in seconds
  
  private destroy$ = new Subject<void>();
  private localStorageKey = 'snakeGameHighScore';

  constructor() {}

  ngOnInit(): void {
    this.loadHighScore();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Method to update the current score
  updateScore(newScore: number): void {
    this.currentScore = newScore;
    
    // Check if new high score
    if (this.currentScore > this.highScore) {
      this.highScore = this.currentScore;
      this.saveHighScore();
    }
  }

  // Method to add points to current score
  addScore(points: number): void {
    this.updateScore(this.currentScore + points);
  }

  // Method to update snake length
  updateSnakeLength(length: number): void {
    this.snakeLength = length;
  }

  // Method to update game time
  updateGameTime(timeInSeconds: number): void {
    this.gameTime = timeInSeconds;
  }

  // Method to format time for display (MM:SS)
  getFormattedTime(): string {
    const minutes = Math.floor(this.gameTime / 60);
    const seconds = this.gameTime % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  // Method to calculate score per minute
  getScorePerMinute(): number {
    if (this.gameTime === 0) return 0;
    return Math.round((this.currentScore / this.gameTime) * 60);
  }

  // Method to calculate food eaten count
  getFoodEaten(): number {
    return this.snakeLength - GAME_CONFIG.initialSnakeLength;
  }

  // Method to reset score display
  reset(): void {
    this.currentScore = 0;
    this.snakeLength = GAME_CONFIG.initialSnakeLength;
    this.gameTime = 0;
  }

  // Method to load high score from localStorage
  private loadHighScore(): void {
    try {
      const savedHighScore = localStorage.getItem(this.localStorageKey);
      if (savedHighScore) {
        this.highScore = parseInt(savedHighScore, 10) || 0;
      }
    } catch (error) {
      console.warn('Could not load high score from localStorage:', error);
      this.highScore = 0;
    }
  }

  // Method to save high score to localStorage
  private saveHighScore(): void {
    try {
      localStorage.setItem(this.localStorageKey, this.highScore.toString());
    } catch (error) {
      console.warn('Could not save high score to localStorage:', error);
    }
  }

  // Method to get current score with animation class
  getCurrentScoreClass(): string {
    return 'score-value';
  }

  // Method to get high score status
  isNewHighScore(): boolean {
    return this.currentScore > 0 && this.currentScore === this.highScore;
  }

  // Method to clear high score (for testing/reset purposes)
  clearHighScore(): void {
    this.highScore = 0;
    try {
      localStorage.removeItem(this.localStorageKey);
    } catch (error) {
      console.warn('Could not clear high score from localStorage:', error);
    }
  }

  // Method to get achievement status
  getAchievementLevel(): string {
    const foodEaten = this.getFoodEaten();
    
    if (foodEaten >= 100) return 'Snake Master';
    if (foodEaten >= 50) return 'Pro Slitherer';
    if (foodEaten >= 25) return 'Experienced';
    if (foodEaten >= 10) return 'Getting Good';
    if (foodEaten >= 5) return 'Beginner';
    return 'Newbie';
  }

  // Method to get performance rating based on score per minute
  getPerformanceRating(): string {
    const spm = this.getScorePerMinute();
    
    if (spm >= 300) return 'Lightning Fast';
    if (spm >= 200) return 'Very Fast';
    if (spm >= 150) return 'Fast';
    if (spm >= 100) return 'Good';
    if (spm >= 50) return 'Average';
    return 'Slow & Steady';
  }
}

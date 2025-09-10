import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { GAME_CONFIG } from '../../models';

@Component({
  selector: 'app-game-over',
  templateUrl: './game-over.component.html',
  styleUrls: ['./game-over.component.scss']
})
export class GameOverComponent implements OnInit {
  @Input() finalScore: number = 0;
  @Input() highScore: number = 0;
  @Input() snakeLength: number = GAME_CONFIG.initialSnakeLength;
  @Input() gameTime: number = 0; // in seconds
  @Input() isNewHighScore: boolean = false;
  
  @Output() restartGame = new EventEmitter<void>();
  @Output() newGame = new EventEmitter<void>();
  @Output() shareScore = new EventEmitter<{score: number, length: number, time: number}>();

  // Game statistics
  foodEaten: number = 0;
  averageScorePerMinute: number = 0;
  gameRating: string = '';
  achievements: string[] = [];

  constructor() {}

  ngOnInit(): void {
    this.calculateStatistics();
    this.determineAchievements();
    this.setGameRating();
  }

  // Calculate game statistics
  private calculateStatistics(): void {
    this.foodEaten = this.snakeLength - GAME_CONFIG.initialSnakeLength;
    this.averageScorePerMinute = this.gameTime > 0 
      ? Math.round((this.finalScore / this.gameTime) * 60) 
      : 0;
  }

  // Determine achievements based on performance
  private determineAchievements(): void {
    this.achievements = [];
    
    if (this.isNewHighScore) {
      this.achievements.push('🏆 New High Score!');
    }
    
    if (this.foodEaten >= 50) {
      this.achievements.push('🐍 Snake Master');
    } else if (this.foodEaten >= 25) {
      this.achievements.push('🎯 Expert Player');
    } else if (this.foodEaten >= 10) {
      this.achievements.push('⭐ Good Player');
    }
    
    if (this.averageScorePerMinute >= 200) {
      this.achievements.push('⚡ Lightning Fast');
    } else if (this.averageScorePerMinute >= 100) {
      this.achievements.push('🚀 Speed Demon');
    }
    
    if (this.gameTime >= 300) { // 5 minutes
      this.achievements.push('⏱️ Endurance Player');
    }
    
    if (this.snakeLength >= GAME_CONFIG.gridWidth / 3) {
      this.achievements.push('📏 Long Snake');
    }
    
    // Special achievements
    if (this.foodEaten === 0) {
      this.achievements.push('🥺 Hungry Snake');
    } else if (this.foodEaten === 1) {
      this.achievements.push('🍎 First Bite');
    }
  }

  // Set overall game rating
  private setGameRating(): void {
    if (this.finalScore >= 500) {
      this.gameRating = 'Outstanding!';
    } else if (this.finalScore >= 300) {
      this.gameRating = 'Excellent!';
    } else if (this.finalScore >= 200) {
      this.gameRating = 'Great!';
    } else if (this.finalScore >= 100) {
      this.gameRating = 'Good!';
    } else if (this.finalScore >= 50) {
      this.gameRating = 'Not Bad!';
    } else {
      this.gameRating = 'Keep Trying!';
    }
  }

  // Format time for display (MM:SS)
  getFormattedTime(): string {
    const minutes = Math.floor(this.gameTime / 60);
    const seconds = this.gameTime % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  // Handle restart game button click
  onRestartGame(): void {
    this.restartGame.emit();
  }

  // Handle new game button click
  onNewGame(): void {
    this.newGame.emit();
  }

  // Handle share score button click
  onShareScore(): void {
    this.shareScore.emit({
      score: this.finalScore,
      length: this.snakeLength,
      time: this.gameTime
    });
  }

  // Get performance percentage (0-100)
  getPerformancePercentage(): number {
    // Base calculation on multiple factors
    const scoreWeight = Math.min(this.finalScore / 500, 1) * 40; // 40% weight
    const lengthWeight = Math.min(this.foodEaten / 50, 1) * 30; // 30% weight
    const speedWeight = Math.min(this.averageScorePerMinute / 200, 1) * 30; // 30% weight
    
    return Math.round(scoreWeight + lengthWeight + speedWeight);
  }

  // Get performance color based on percentage
  getPerformanceColor(): string {
    const percentage = this.getPerformancePercentage();
    
    if (percentage >= 80) return 'var(--snake-head-color)';
    if (percentage >= 60) return '#f59e0b';
    if (percentage >= 40) return 'var(--button-bg-color)';
    return 'var(--food-color)';
  }

  // Get encouragement message
  getEncouragementMessage(): string {
    const percentage = this.getPerformancePercentage();
    
    if (percentage >= 90) {
      return "You're a Snake Game legend! 🏆";
    } else if (percentage >= 70) {
      return "Impressive skills! Keep it up! 🌟";
    } else if (percentage >= 50) {
      return "Good job! You're getting better! 📈";
    } else if (percentage >= 30) {
      return "Nice try! Practice makes perfect! 💪";
    } else {
      return "Don't give up! Every expert was once a beginner! 🎯";
    }
  }

  // Check if should show confetti animation
  shouldShowConfetti(): boolean {
    return this.isNewHighScore || this.finalScore >= 200 || this.foodEaten >= 20;
  }

  // Get tips for improvement
  getImprovementTips(): string[] {
    const tips: string[] = [];
    
    if (this.averageScorePerMinute < 50) {
      tips.push("💡 Try to move more quickly to increase your score per minute");
    }
    
    if (this.foodEaten < 5) {
      tips.push("🍎 Focus on eating more food to grow your snake");
    }
    
    if (this.gameTime < 60) {
      tips.push("⏱️ Try to survive longer to improve your endurance");
    }
    
    if (tips.length === 0) {
      tips.push("🎯 You're doing great! Keep practicing to master the game");
    }
    
    return tips;
  }
}

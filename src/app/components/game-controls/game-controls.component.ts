import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { GameState } from '../../models';

@Component({
  selector: 'app-game-controls',
  templateUrl: './game-controls.component.html',
  styleUrls: ['./game-controls.component.scss']
})
export class GameControlsComponent implements OnInit {
  @Input() gameState: GameState = GameState.NotStarted;
  @Input() isPaused: boolean = false;
  @Input() isGameOver: boolean = false;
  
  @Output() startGame = new EventEmitter<void>();
  @Output() pauseGame = new EventEmitter<void>();
  @Output() resumeGame = new EventEmitter<void>();
  @Output() restartGame = new EventEmitter<void>();
  @Output() resetGame = new EventEmitter<void>();

  // Expose enum to template
  GameState = GameState;
  
  // Button states
  isStartDisabled = false;
  isPauseDisabled = false;
  isRestartDisabled = false;

  constructor() {}

  ngOnInit(): void {
    this.updateButtonStates();
  }

  ngOnChanges(): void {
    this.updateButtonStates();
  }

  // Method to handle start game button click
  onStartGame(): void {
    if (this.canStart()) {
      this.startGame.emit();
      this.updateButtonStates();
    }
  }

  // Method to handle pause/resume button click
  onTogglePause(): void {
    if (this.canTogglePause()) {
      if (this.isPaused || this.gameState === GameState.Paused) {
        this.resumeGame.emit();
      } else {
        this.pauseGame.emit();
      }
      this.updateButtonStates();
    }
  }

  // Method to handle restart button click
  onRestartGame(): void {
    if (this.canRestart()) {
      this.restartGame.emit();
      this.updateButtonStates();
    }
  }

  // Method to handle reset button click (full reset)
  onResetGame(): void {
    this.resetGame.emit();
    this.updateButtonStates();
  }

  // Check if start button should be enabled
  private canStart(): boolean {
    return this.gameState === GameState.NotStarted;
  }

  // Check if pause/resume toggle should be enabled
  private canTogglePause(): boolean {
    return this.gameState === GameState.Playing || this.gameState === GameState.Paused;
  }

  // Check if restart button should be enabled
  private canRestart(): boolean {
    return this.gameState !== GameState.NotStarted;
  }

  // Update button disabled states
  private updateButtonStates(): void {
    this.isStartDisabled = !this.canStart();
    this.isPauseDisabled = !this.canTogglePause();
    this.isRestartDisabled = !this.canRestart();
  }

  // Get the text for the pause/resume button
  getPauseButtonText(): string {
    if (this.gameState === GameState.Paused || this.isPaused) {
      return 'Resume';
    }
    return 'Pause';
  }

  // Get the icon for the pause/resume button
  getPauseButtonIcon(): string {
    if (this.gameState === GameState.Paused || this.isPaused) {
      return '▶️';
    }
    return '⏸️';
  }

  // Get appropriate button class based on game state
  getButtonClass(buttonType: string): string {
    const baseClass = 'btn control-btn';
    
    switch (buttonType) {
      case 'start':
        return `${baseClass} start-btn ${this.isStartDisabled ? 'disabled' : 'enabled'}`;
      case 'pause':
        return `${baseClass} pause-btn ${this.isPauseDisabled ? 'disabled' : 'enabled'}`;
      case 'restart':
        return `${baseClass} restart-btn ${this.isRestartDisabled ? 'disabled' : 'enabled'}`;
      case 'reset':
        return `${baseClass} reset-btn`;
      default:
        return baseClass;
    }
  }

  // Check if any controls should be shown
  showControls(): boolean {
    return true; // Always show controls for better UX
  }

  // Get game state display text
  getGameStateText(): string {
    switch (this.gameState) {
      case GameState.NotStarted:
        return 'Ready to Play';
      case GameState.Playing:
        return 'Playing';
      case GameState.Paused:
        return 'Paused';
      case GameState.GameOver:
        return 'Game Over';
      default:
        return '';
    }
  }

  // Check if instructions should be shown
  showInstructions(): boolean {
    return this.gameState === GameState.NotStarted;
  }

  // Get current control instructions
  getInstructions(): string[] {
    const instructions = [
      '🔼 Arrow keys to move',
      '⏸️ Space to pause',
      '🔄 Enter to restart'
    ];

    if (this.gameState === GameState.NotStarted) {
      instructions.unshift('🎮 Click Start to begin');
    }

    return instructions;
  }
}

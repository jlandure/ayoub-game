import { Component, OnInit, OnDestroy, HostListener, ViewChild, AfterViewInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { GameState, Position } from './models';
import { GameCoordinatorService } from './services/game-coordinator.service';
import { GameStateService } from './services/game-state.service';
import { ScoreService } from './services/score.service';
import { GameBoardComponent } from './components/game-board/game-board.component';
import { SnakeComponent } from './components/snake/snake.component';
import { FoodComponent } from './components/food/food.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild(GameBoardComponent) gameBoardComponent!: GameBoardComponent;
  @ViewChild(SnakeComponent) snakeComponent!: SnakeComponent;
  @ViewChild(FoodComponent) foodComponent!: FoodComponent;

  title = 'Snake Game';
  gameState = GameState.NotStarted;
  GameState = GameState; // Expose enum to template

  // Game data for templates
  currentScore = 0;
  highScore = 0;
  snakeLength = 3;
  gameTime = 0;
  
  // Game over data
  finalScore = 0;
  isNewHighScore = false;

  private destroy$ = new Subject<void>();

  constructor(
    private gameCoordinator: GameCoordinatorService,
    private gameStateService: GameStateService,
    private scoreService: ScoreService
  ) {}

  ngOnInit(): void {
    this.subscribeToGameState();
    this.subscribeToScore();
    this.subscribeToGameEvents();
  }

  ngAfterViewInit(): void {
    this.initializeGameComponents();
    this.startRenderLoop();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private subscribeToGameState(): void {
    this.gameStateService.gameState$
      .pipe(takeUntil(this.destroy$))
      .subscribe(state => {
        this.gameState = state;
      });

    this.gameStateService.snakeLength$
      .pipe(takeUntil(this.destroy$))
      .subscribe(length => {
        this.snakeLength = length;
      });

    this.gameStateService.gameTime$
      .pipe(takeUntil(this.destroy$))
      .subscribe(time => {
        this.gameTime = time;
      });
  }

  private subscribeToScore(): void {
    this.scoreService.currentScore$
      .pipe(takeUntil(this.destroy$))
      .subscribe(score => {
        this.currentScore = score;
      });

    this.scoreService.highScore$
      .pipe(takeUntil(this.destroy$))
      .subscribe(highScore => {
        this.highScore = highScore;
      });
  }

  private subscribeToGameEvents(): void {
    this.gameStateService.gameOver$
      .pipe(takeUntil(this.destroy$))
      .subscribe(gameOverData => {
        this.finalScore = gameOverData.finalScore;
        this.isNewHighScore = gameOverData.isNewHighScore;
      });

    this.gameStateService.gameReset$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.resetComponents();
      });
  }

  private initializeGameComponents(): void {
    // Set up component references
    if (this.snakeComponent) {
      this.snakeComponent.gameBoard = this.gameBoardComponent;
    }
    
    if (this.foodComponent) {
      this.foodComponent.gameBoard = this.gameBoardComponent;
      this.foodComponent.snake = this.snakeComponent;
    }
  }

  private startRenderLoop(): void {
    const renderGame = () => {
      if (this.gameState === GameState.Playing || this.gameState === GameState.Paused) {
        this.updateGameComponents();
      }
      requestAnimationFrame(renderGame);
    };
    requestAnimationFrame(renderGame);
  }

  private updateGameComponents(): void {
    const gameStats = this.gameCoordinator.getGameStats();
    
    // Update snake positions
    if (this.snakeComponent && gameStats.snake.length > 0) {
      this.snakeComponent.snake.segments = gameStats.snake;
      this.snakeComponent.snake.direction = gameStats.direction;
      this.snakeComponent.render();
    }
    
    // Update food position
    if (this.foodComponent && gameStats.food) {
      if (!this.foodComponent.getFoodPosition() || 
          !this.arePositionsEqual(this.foodComponent.getFoodPosition()!, gameStats.food)) {
        this.foodComponent.foodPosition = gameStats.food;
        this.foodComponent.spawnFood();
      }
    }
  }

  private resetComponents(): void {
    if (this.gameBoardComponent) {
      this.gameBoardComponent.redrawGrid();
    }
    
    if (this.snakeComponent) {
      this.snakeComponent.reset();
    }
    
    if (this.foodComponent) {
      this.foodComponent.reset();
    }
  }

  private arePositionsEqual(pos1: Position, pos2: Position): boolean {
    return pos1.x === pos2.x && pos1.y === pos2.y;
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardInput(event: KeyboardEvent): void {
    // Keyboard input is handled by the KeyboardInputService
    // This prevents default browser behavior for game keys
    const gameKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Enter', 'Escape'];
    if (gameKeys.includes(event.key)) {
      event.preventDefault();
    }
  }

  // Game control methods called by template
  onStartGame(): void {
    this.gameCoordinator.startGame();
  }

  onPauseGame(): void {
    this.gameCoordinator.togglePause();
  }

  onRestartGame(): void {
    this.gameCoordinator.restartGame();
  }

  onNewGame(): void {
    this.gameCoordinator.resetGame();
  }

  onResumeGame(): void {
    this.gameCoordinator.togglePause();
  }

  onShareScore(): void {
    const gameStats = this.gameCoordinator.getGameStats();
    const shareData = {
      score: this.finalScore,
      length: this.snakeLength,
      time: this.gameTime
    };
    
    // Simple share implementation
    if (navigator.share) {
      navigator.share({
        title: 'Snake Game Score',
        text: `I scored ${shareData.score} points in Snake Game! My snake was ${shareData.length} segments long.`,
        url: window.location.href
      }).catch(console.error);
    } else {
      // Fallback: copy to clipboard
      const shareText = `I scored ${shareData.score} points in Snake Game! My snake was ${shareData.length} segments long. Play at ${window.location.href}`;
      navigator.clipboard.writeText(shareText).then(() => {
        alert('Score copied to clipboard!');
      }).catch(() => {
        alert(`Score: ${shareData.score} points, Length: ${shareData.length} segments`);
      });
    }
  }
}

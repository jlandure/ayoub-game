import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { Position, GAME_CONFIG } from '../../models';
import { GameBoardComponent } from '../game-board/game-board.component';
import { SnakeComponent } from '../snake/snake.component';

@Component({
  selector: 'app-food',
  templateUrl: './food.component.html',
  styleUrls: ['./food.component.scss']
})
export class FoodComponent implements OnInit, OnDestroy {
  @Input() gameBoard!: GameBoardComponent;
  @Input() snake!: SnakeComponent;
  
  foodPosition: Position | null = null;
  private destroy$ = new Subject<void>();

  constructor() {}

  ngOnInit(): void {
    // Food will be spawned when game starts
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Method to spawn food at a random empty position
  spawnFood(): void {
    if (!this.snake) {
      console.warn('Snake component not available for food spawning');
      return;
    }

    const emptyCells = this.getEmptyCells();
    
    if (emptyCells.length === 0) {
      console.warn('No empty cells available for food spawning');
      return;
    }

    // Remove previous food if it exists
    if (this.foodPosition) {
      this.clearFood();
    }

    // Select random empty cell
    const randomIndex = Math.floor(Math.random() * emptyCells.length);
    this.foodPosition = emptyCells[randomIndex];
    
    this.renderFood();
  }

  // Method to render food on the game board
  private renderFood(): void {
    if (!this.gameBoard || !this.foodPosition) return;

    const foodColor = getComputedStyle(document.documentElement)
      .getPropertyValue('--food-color').trim();
    
    this.gameBoard.drawCell(this.foodPosition.x, this.foodPosition.y, foodColor);
    
    // Add glow effect by drawing a slightly larger, semi-transparent version
    this.addGlowEffect();
  }

  // Add glow effect to food
  private addGlowEffect(): void {
    if (!this.gameBoard || !this.foodPosition) return;

    const context = this.gameBoard.getCanvasContext();
    const cellSize = this.gameBoard.getCellSize();
    
    if (!context) return;

    const centerX = (this.foodPosition.x * cellSize) + (cellSize / 2);
    const centerY = (this.foodPosition.y * cellSize) + (cellSize / 2);
    
    // Create radial gradient for glow effect
    const gradient = context.createRadialGradient(
      centerX, centerY, 0,
      centerX, centerY, cellSize
    );
    
    const glowColor = getComputedStyle(document.documentElement)
      .getPropertyValue('--food-glow-color').trim();
    const foodColor = getComputedStyle(document.documentElement)
      .getPropertyValue('--food-color').trim();
    
    gradient.addColorStop(0, foodColor);
    gradient.addColorStop(0.7, glowColor + '80'); // 50% opacity
    gradient.addColorStop(1, 'transparent');
    
    // Draw glow
    context.save();
    context.globalCompositeOperation = 'screen';
    context.fillStyle = gradient;
    context.fillRect(
      this.foodPosition.x * cellSize, 
      this.foodPosition.y * cellSize, 
      cellSize, 
      cellSize
    );
    context.restore();
  }

  // Method to clear food from the board
  private clearFood(): void {
    if (!this.gameBoard || !this.foodPosition) return;
    
    this.gameBoard.clearCell(this.foodPosition.x, this.foodPosition.y);
  }

  // Method to get all empty cells on the board
  private getEmptyCells(): Position[] {
    const emptyCells: Position[] = [];
    
    for (let x = 0; x < GAME_CONFIG.gridWidth; x++) {
      for (let y = 0; y < GAME_CONFIG.gridHeight; y++) {
        const position: Position = { x, y };
        
        // Check if position is not occupied by snake
        if (!this.snake.isPositionOccupied(position)) {
          emptyCells.push(position);
        }
      }
    }
    
    return emptyCells;
  }

  // Method to check if snake head collides with food
  checkFoodCollision(): boolean {
    if (!this.foodPosition) return false;
    
    const headPosition = this.snake.getHeadPosition();
    if (!headPosition) return false;
    
    return headPosition.x === this.foodPosition.x && 
           headPosition.y === this.foodPosition.y;
  }

  // Method to consume food (called when snake eats it)
  consumeFood(): void {
    if (!this.foodPosition) return;
    
    // Clear current food
    this.clearFood();
    this.foodPosition = null;
    
    // Spawn new food
    setTimeout(() => {
      this.spawnFood();
    }, 100); // Small delay for visual effect
  }

  // Getter for current food position
  getFoodPosition(): Position | null {
    return this.foodPosition;
  }

  // Method to remove all food (used during game reset)
  removeFood(): void {
    if (this.foodPosition) {
      this.clearFood();
      this.foodPosition = null;
    }
  }

  // Method to reset food state
  reset(): void {
    this.removeFood();
  }

  // Method to check if food exists
  hasFood(): boolean {
    return this.foodPosition !== null;
  }
}

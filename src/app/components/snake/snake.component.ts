import { Component, OnInit, OnDestroy, Input, ViewChild, ElementRef } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { Position, Direction, Snake, GAME_CONFIG } from '../../models';
import { GameBoardComponent } from '../game-board/game-board.component';

@Component({
  selector: 'app-snake',
  templateUrl: './snake.component.html',
  styleUrls: ['./snake.component.scss']
})
export class SnakeComponent implements OnInit, OnDestroy {
  @Input() gameBoard!: GameBoardComponent;
  
  snake: Snake = {
    segments: [],
    direction: GAME_CONFIG.initialDirection,
    nextDirection: undefined
  };

  private destroy$ = new Subject<void>();
  private previousSegments: Position[] = [];

  constructor() {}

  ngOnInit(): void {
    this.initializeSnake();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeSnake(): void {
    // Start snake in the center of the grid
    const centerX = Math.floor(GAME_CONFIG.gridWidth / 2);
    const centerY = Math.floor(GAME_CONFIG.gridHeight / 2);
    
    // Create initial snake segments
    this.snake.segments = [];
    for (let i = 0; i < GAME_CONFIG.initialSnakeLength; i++) {
      this.snake.segments.push({
        x: centerX - i,
        y: centerY
      });
    }
    
    this.snake.direction = GAME_CONFIG.initialDirection;
    this.snake.nextDirection = undefined;
    this.previousSegments = [...this.snake.segments];
  }

  // Method to render the snake on the game board
  render(): void {
    if (!this.gameBoard) return;

    // Clear previous snake positions
    this.previousSegments.forEach((segment, index) => {
      // Only clear if this position is not currently occupied by the snake
      const isCurrentlyOccupied = this.snake.segments.some(currentSegment => 
        currentSegment.x === segment.x && currentSegment.y === segment.y
      );
      
      if (!isCurrentlyOccupied) {
        this.gameBoard.clearCell(segment.x, segment.y);
      }
    });

    // Draw current snake
    this.snake.segments.forEach((segment, index) => {
      const isHead = index === 0;
      const color = isHead 
        ? getComputedStyle(document.documentElement).getPropertyValue('--snake-head-color').trim()
        : getComputedStyle(document.documentElement).getPropertyValue('--snake-body-color').trim();
      
      const borderColor = getComputedStyle(document.documentElement)
        .getPropertyValue('--snake-border-color').trim();
      
      this.gameBoard.drawCell(segment.x, segment.y, color, borderColor);
    });

    // Update previous segments for next render
    this.previousSegments = [...this.snake.segments];
  }

  // Method to move the snake
  move(): Position | null {
    if (this.snake.segments.length === 0) return null;

    // Apply queued direction change if valid
    if (this.snake.nextDirection && this.isValidDirectionChange(this.snake.nextDirection)) {
      this.snake.direction = this.snake.nextDirection;
      this.snake.nextDirection = undefined;
    }

    // Calculate new head position based on current direction
    const currentHead = this.snake.segments[0];
    const newHead: Position = { ...currentHead };

    switch (this.snake.direction) {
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

    // Add new head
    this.snake.segments.unshift(newHead);

    // Remove tail (will be added back if food is eaten)
    const removedTail = this.snake.segments.pop();

    return removedTail || null;
  }

  // Method to grow the snake (called when food is eaten)
  grow(): void {
    if (this.snake.segments.length === 0) return;

    // Add a new segment at the tail position
    const tail = this.snake.segments[this.snake.segments.length - 1];
    const secondToLast = this.snake.segments.length > 1 
      ? this.snake.segments[this.snake.segments.length - 2] 
      : tail;

    // Calculate where to place the new segment
    const newSegment: Position = {
      x: tail.x + (tail.x - secondToLast.x),
      y: tail.y + (tail.y - secondToLast.y)
    };

    this.snake.segments.push(newSegment);
  }

  // Method to change snake direction
  changeDirection(newDirection: Direction): void {
    if (this.isValidDirectionChange(newDirection)) {
      this.snake.nextDirection = newDirection;
    }
  }

  // Check if direction change is valid (can't reverse into itself)
  private isValidDirectionChange(newDirection: Direction): boolean {
    const currentDirection = this.snake.direction;
    
    // Can't reverse direction
    const oppositeDirections = {
      [Direction.Up]: Direction.Down,
      [Direction.Down]: Direction.Up,
      [Direction.Left]: Direction.Right,
      [Direction.Right]: Direction.Left
    };

    return oppositeDirections[currentDirection] !== newDirection;
  }

  // Method to check if snake collides with itself
  checkSelfCollision(): boolean {
    if (this.snake.segments.length < 2) return false;
    
    const head = this.snake.segments[0];
    return this.snake.segments.slice(1).some(segment => 
      segment.x === head.x && segment.y === head.y
    );
  }

  // Method to check if snake head collides with walls
  checkWallCollision(): boolean {
    const head = this.snake.segments[0];
    return head.x < 0 || 
           head.x >= GAME_CONFIG.gridWidth || 
           head.y < 0 || 
           head.y >= GAME_CONFIG.gridHeight;
  }

  // Getter for snake head position
  getHeadPosition(): Position | null {
    return this.snake.segments.length > 0 ? this.snake.segments[0] : null;
  }

  // Getter for snake length
  getLength(): number {
    return this.snake.segments.length;
  }

  // Method to reset snake to initial state
  reset(): void {
    this.initializeSnake();
    this.previousSegments = [];
  }

  // Check if position is occupied by snake
  isPositionOccupied(position: Position): boolean {
    return this.snake.segments.some(segment => 
      segment.x === position.x && segment.y === position.y
    );
  }
}

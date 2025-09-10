import { Injectable } from '@angular/core';
import { Position, GAME_CONFIG } from '../models';

@Injectable({
  providedIn: 'root'
})
export class CollisionDetectionService {
  constructor() {}

  // Check if position is within game boundaries
  isWithinBounds(position: Position): boolean {
    return position.x >= 0 && 
           position.x < GAME_CONFIG.gridWidth && 
           position.y >= 0 && 
           position.y < GAME_CONFIG.gridHeight;
  }

  // Check wall collision
  checkWallCollision(position: Position): boolean {
    return !this.isWithinBounds(position);
  }

  // Check if snake head collides with its body
  checkSelfCollision(snakeSegments: Position[]): boolean {
    if (snakeSegments.length < 2) {
      return false;
    }

    const head = snakeSegments[0];
    const body = snakeSegments.slice(1);

    return body.some(segment => 
      this.arePositionsEqual(head, segment)
    );
  }

  // Check if snake head collides with food
  checkFoodCollision(snakeHead: Position, foodPosition: Position): boolean {
    return this.arePositionsEqual(snakeHead, foodPosition);
  }

  // Check if a position is occupied by any part of the snake
  isPositionOccupiedBySnake(position: Position, snakeSegments: Position[]): boolean {
    return snakeSegments.some(segment => 
      this.arePositionsEqual(position, segment)
    );
  }

  // Check collision between two rectangular areas (for future power-ups or obstacles)
  checkRectangleCollision(
    pos1: Position, 
    size1: { width: number, height: number },
    pos2: Position, 
    size2: { width: number, height: number }
  ): boolean {
    return pos1.x < pos2.x + size2.width &&
           pos1.x + size1.width > pos2.x &&
           pos1.y < pos2.y + size2.height &&
           pos1.y + size1.height > pos2.y;
  }

  // Find all empty positions on the grid (not occupied by snake)
  findEmptyPositions(snakeSegments: Position[]): Position[] {
    const emptyPositions: Position[] = [];

    for (let x = 0; x < GAME_CONFIG.gridWidth; x++) {
      for (let y = 0; y < GAME_CONFIG.gridHeight; y++) {
        const position: Position = { x, y };
        
        if (!this.isPositionOccupiedBySnake(position, snakeSegments)) {
          emptyPositions.push(position);
        }
      }
    }

    return emptyPositions;
  }

  // Find a random empty position for food spawning
  findRandomEmptyPosition(snakeSegments: Position[]): Position | null {
    const emptyPositions = this.findEmptyPositions(snakeSegments);
    
    if (emptyPositions.length === 0) {
      return null; // Game board is full
    }

    const randomIndex = Math.floor(Math.random() * emptyPositions.length);
    return emptyPositions[randomIndex];
  }

  // Find empty positions within a certain distance from a point
  findEmptyPositionsNear(
    centerPosition: Position, 
    maxDistance: number, 
    snakeSegments: Position[]
  ): Position[] {
    const emptyPositions: Position[] = [];

    for (let x = 0; x < GAME_CONFIG.gridWidth; x++) {
      for (let y = 0; y < GAME_CONFIG.gridHeight; y++) {
        const position: Position = { x, y };
        const distance = this.calculateManhattanDistance(centerPosition, position);
        
        if (distance <= maxDistance && 
            !this.isPositionOccupiedBySnake(position, snakeSegments)) {
          emptyPositions.push(position);
        }
      }
    }

    return emptyPositions;
  }

  // Calculate Manhattan distance between two positions
  calculateManhattanDistance(pos1: Position, pos2: Position): number {
    return Math.abs(pos1.x - pos2.x) + Math.abs(pos1.y - pos2.y);
  }

  // Calculate Euclidean distance between two positions
  calculateEuclideanDistance(pos1: Position, pos2: Position): number {
    const dx = pos1.x - pos2.x;
    const dy = pos1.y - pos2.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  // Check if two positions are equal
  arePositionsEqual(pos1: Position, pos2: Position): boolean {
    return pos1.x === pos2.x && pos1.y === pos2.y;
  }

  // Check if snake is about to collide with itself in the next move
  predictSelfCollision(snakeSegments: Position[], nextHeadPosition: Position): boolean {
    const body = snakeSegments.slice(1); // Exclude current head
    return body.some(segment => 
      this.arePositionsEqual(nextHeadPosition, segment)
    );
  }

  // Check if snake is about to hit a wall in the next move
  predictWallCollision(nextHeadPosition: Position): boolean {
    return this.checkWallCollision(nextHeadPosition);
  }

  // Get all positions adjacent to a given position (for AI or hint systems)
  getAdjacentPositions(position: Position, includeInvalid: boolean = false): Position[] {
    const adjacent: Position[] = [
      { x: position.x, y: position.y - 1 }, // Up
      { x: position.x, y: position.y + 1 }, // Down
      { x: position.x - 1, y: position.y }, // Left
      { x: position.x + 1, y: position.y }  // Right
    ];

    return includeInvalid 
      ? adjacent 
      : adjacent.filter(pos => this.isWithinBounds(pos));
  }

  // Get safe adjacent positions (not occupied by snake)
  getSafeAdjacentPositions(position: Position, snakeSegments: Position[]): Position[] {
    return this.getAdjacentPositions(position)
      .filter(pos => !this.isPositionOccupiedBySnake(pos, snakeSegments));
  }

  // Check if snake is trapped (no safe moves available)
  isSnakeTrapped(snakeHead: Position, snakeSegments: Position[]): boolean {
    const safePositions = this.getSafeAdjacentPositions(snakeHead, snakeSegments);
    return safePositions.length === 0;
  }

  // Find the best position for food (farthest from snake head)
  findBestFoodPosition(snakeSegments: Position[]): Position | null {
    const emptyPositions = this.findEmptyPositions(snakeSegments);
    
    if (emptyPositions.length === 0) {
      return null;
    }

    const snakeHead = snakeSegments[0];
    let bestPosition = emptyPositions[0];
    let maxDistance = 0;

    for (const position of emptyPositions) {
      const distance = this.calculateManhattanDistance(snakeHead, position);
      if (distance > maxDistance) {
        maxDistance = distance;
        bestPosition = position;
      }
    }

    return bestPosition;
  }

  // Check if a position is in a corner
  isCornerPosition(position: Position): boolean {
    return (position.x === 0 || position.x === GAME_CONFIG.gridWidth - 1) &&
           (position.y === 0 || position.y === GAME_CONFIG.gridHeight - 1);
  }

  // Check if a position is on the edge of the board
  isEdgePosition(position: Position): boolean {
    return position.x === 0 || 
           position.x === GAME_CONFIG.gridWidth - 1 || 
           position.y === 0 || 
           position.y === GAME_CONFIG.gridHeight - 1;
  }

  // Get collision type for debugging/analytics
  getCollisionType(snakeSegments: Position[]): 'none' | 'wall' | 'self' | 'trapped' {
    if (snakeSegments.length === 0) {
      return 'none';
    }

    const head = snakeSegments[0];

    if (this.checkWallCollision(head)) {
      return 'wall';
    }

    if (this.checkSelfCollision(snakeSegments)) {
      return 'self';
    }

    if (this.isSnakeTrapped(head, snakeSegments)) {
      return 'trapped';
    }

    return 'none';
  }

  // Calculate game completion percentage (how much of the board is filled)
  calculateBoardFillPercentage(snakeSegments: Position[]): number {
    const totalCells = GAME_CONFIG.gridWidth * GAME_CONFIG.gridHeight;
    const occupiedCells = snakeSegments.length;
    return (occupiedCells / totalCells) * 100;
  }

  // Check if the game is theoretically winnable (snake can fill entire board)
  isGameWinnable(): boolean {
    const totalCells = GAME_CONFIG.gridWidth * GAME_CONFIG.gridHeight;
    return totalCells > GAME_CONFIG.initialSnakeLength; // Basic check
  }

  // Get maximum possible snake length
  getMaxPossibleSnakeLength(): number {
    return GAME_CONFIG.gridWidth * GAME_CONFIG.gridHeight;
  }

  // Validate position is within expected bounds
  validatePosition(position: Position): boolean {
    return Number.isInteger(position.x) && 
           Number.isInteger(position.y) && 
           position.x >= 0 && 
           position.y >= 0 &&
           position.x < GAME_CONFIG.gridWidth && 
           position.y < GAME_CONFIG.gridHeight;
  }

  // Get collision information for detailed feedback
  getCollisionInfo(snakeSegments: Position[]): {
    hasCollision: boolean;
    type: 'none' | 'wall' | 'self' | 'trapped';
    position?: Position;
    details?: string;
  } {
    if (snakeSegments.length === 0) {
      return { hasCollision: false, type: 'none' };
    }

    const head = snakeSegments[0];
    const collisionType = this.getCollisionType(snakeSegments);

    if (collisionType === 'none') {
      return { hasCollision: false, type: 'none' };
    }

    let details = '';
    switch (collisionType) {
      case 'wall':
        details = `Snake hit wall at position (${head.x}, ${head.y})`;
        break;
      case 'self':
        details = `Snake collided with itself at position (${head.x}, ${head.y})`;
        break;
      case 'trapped':
        details = `Snake is trapped at position (${head.x}, ${head.y}) with no safe moves`;
        break;
    }

    return {
      hasCollision: true,
      type: collisionType,
      position: head,
      details
    };
  }
}

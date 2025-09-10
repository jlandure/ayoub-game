import { Direction } from './direction.enum';

export interface GameConfig {
  gridWidth: number;
  gridHeight: number;
  initialSnakeLength: number;
  movementSpeed: number;
  foodScoreValue: number;
  initialDirection: Direction;
}

export const GAME_CONFIG: GameConfig = {
  gridWidth: 150,
  gridHeight: 75,
  initialSnakeLength: 3,
  movementSpeed: 150, // milliseconds
  foodScoreValue: 10,
  initialDirection: Direction.Right
};

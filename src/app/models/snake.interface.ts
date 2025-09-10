import { Position } from './position.interface';
import { Direction } from './direction.enum';

export interface Snake {
  segments: Position[];
  direction: Direction;
  nextDirection?: Direction;
}

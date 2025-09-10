import { Component, OnInit, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { GAME_CONFIG } from '../../models';

@Component({
  selector: 'app-game-board',
  templateUrl: './game-board.component.html',
  styleUrls: ['./game-board.component.scss']
})
export class GameBoardComponent implements OnInit, AfterViewInit {
  @ViewChild('gameCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  
  private context!: CanvasRenderingContext2D;
  cellSize = 8; // Will be calculated based on viewport
  canvasWidth = 0;
  canvasHeight = 0;

  readonly gridWidth = GAME_CONFIG.gridWidth;
  readonly gridHeight = GAME_CONFIG.gridHeight;

  constructor() {}

  ngOnInit(): void {
    this.calculateDimensions();
  }

  ngAfterViewInit(): void {
    this.initializeCanvas();
    this.drawGrid();
  }

  private calculateDimensions(): void {
    // Calculate optimal cell size based on viewport
    const maxWidth = Math.min(window.innerWidth * 0.9, 1200);
    const maxHeight = Math.min(window.innerHeight * 0.7, 600);
    
    const cellWidthByWidth = Math.floor(maxWidth / this.gridWidth);
    const cellHeightByHeight = Math.floor(maxHeight / this.gridHeight);
    
    // Use the smaller dimension to ensure the grid fits within viewport
    this.cellSize = Math.max(4, Math.min(cellWidthByWidth, cellHeightByHeight));
    
    this.canvasWidth = this.gridWidth * this.cellSize;
    this.canvasHeight = this.gridHeight * this.cellSize;
    
    // Update CSS custom property for other components
    document.documentElement.style.setProperty('--cell-size', `${this.cellSize}px`);
  }

  private initializeCanvas(): void {
    const canvas = this.canvasRef.nativeElement;
    canvas.width = this.canvasWidth;
    canvas.height = this.canvasHeight;
    
    this.context = canvas.getContext('2d')!;
    
    // Enable crisp pixel rendering
    this.context.imageSmoothingEnabled = false;
    
    // Set canvas style dimensions
    canvas.style.width = `${this.canvasWidth}px`;
    canvas.style.height = `${this.canvasHeight}px`;
  }

  private drawGrid(): void {
    if (!this.context) return;
    
    // Clear canvas
    this.context.fillStyle = getComputedStyle(document.documentElement)
      .getPropertyValue('--game-bg-color').trim();
    this.context.fillRect(0, 0, this.canvasWidth, this.canvasHeight);
    
    // Draw grid lines
    this.context.strokeStyle = getComputedStyle(document.documentElement)
      .getPropertyValue('--grid-line-color').trim();
    this.context.lineWidth = 1;
    
    // Vertical lines
    for (let x = 0; x <= this.gridWidth; x++) {
      const xPos = x * this.cellSize;
      this.context.beginPath();
      this.context.moveTo(xPos, 0);
      this.context.lineTo(xPos, this.canvasHeight);
      this.context.stroke();
    }
    
    // Horizontal lines
    for (let y = 0; y <= this.gridHeight; y++) {
      const yPos = y * this.cellSize;
      this.context.beginPath();
      this.context.moveTo(0, yPos);
      this.context.lineTo(this.canvasWidth, yPos);
      this.context.stroke();
    }
  }

  // Method to clear a cell (used by snake and food components)
  clearCell(x: number, y: number): void {
    if (!this.context || x < 0 || x >= this.gridWidth || y < 0 || y >= this.gridHeight) {
      return;
    }
    
    const cellX = x * this.cellSize + 1;
    const cellY = y * this.cellSize + 1;
    const cellWidth = this.cellSize - 2;
    const cellHeight = this.cellSize - 2;
    
    // Fill with background color
    this.context.fillStyle = getComputedStyle(document.documentElement)
      .getPropertyValue('--game-bg-color').trim();
    this.context.fillRect(cellX, cellY, cellWidth, cellHeight);
  }

  // Method to draw a filled cell (used by snake and food components)
  drawCell(x: number, y: number, color: string, borderColor?: string): void {
    if (!this.context || x < 0 || x >= this.gridWidth || y < 0 || y >= this.gridHeight) {
      return;
    }
    
    const cellX = x * this.cellSize + 1;
    const cellY = y * this.cellSize + 1;
    const cellWidth = this.cellSize - 2;
    const cellHeight = this.cellSize - 2;
    
    // Fill cell
    this.context.fillStyle = color;
    this.context.fillRect(cellX, cellY, cellWidth, cellHeight);
    
    // Draw border if specified
    if (borderColor) {
      this.context.strokeStyle = borderColor;
      this.context.lineWidth = 1;
      this.context.strokeRect(cellX, cellY, cellWidth, cellHeight);
    }
  }

  // Public getter for canvas context (for child components)
  getCanvasContext(): CanvasRenderingContext2D {
    return this.context;
  }

  // Public getter for cell size (for child components)
  getCellSize(): number {
    return this.cellSize;
  }

  // Method to redraw the entire grid (useful for game resets)
  redrawGrid(): void {
    this.drawGrid();
  }
}

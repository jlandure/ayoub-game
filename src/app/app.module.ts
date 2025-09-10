import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';

import { AppComponent } from './app.component';
import { GameBoardComponent } from './components/game-board/game-board.component';
import { SnakeComponent } from './components/snake/snake.component';
import { FoodComponent } from './components/food/food.component';
import { ScoreDisplayComponent } from './components/score-display/score-display.component';
import { GameControlsComponent } from './components/game-controls/game-controls.component';
import { GameOverComponent } from './components/game-over/game-over.component';

// Services
import { GameCoordinatorService } from './services/game-coordinator.service';
import { GameStateService } from './services/game-state.service';
import { KeyboardInputService } from './services/keyboard-input.service';
import { GameLoopService } from './services/game-loop.service';
import { ScoreService } from './services/score.service';
import { CollisionDetectionService } from './services/collision-detection.service';

@NgModule({
  declarations: [
    AppComponent,
    GameBoardComponent,
    SnakeComponent,
    FoodComponent,
    ScoreDisplayComponent,
    GameControlsComponent,
    GameOverComponent
  ],
  imports: [
    BrowserModule,
    CommonModule
  ],
  providers: [
    GameCoordinatorService,
    GameStateService,
    KeyboardInputService,
    GameLoopService,
    ScoreService,
    CollisionDetectionService
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }

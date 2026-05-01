import { Component, signal, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CanvasEditor } from './components/canvas-editor/canvas-editor';
import { ColorPicker } from './components/color-picker/color-picker';
import { TextEditor } from './components/text-editor/text-editor';
import { UploadPanel } from './components/upload-panel/upload-panel';
import { Toolbar } from './components/toolbar/toolbar';
import { Preview } from './components/preview/preview';
import { DesignStateService } from './services/design-state.service';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet, 
    CommonModule, 
    CanvasEditor, 
    ColorPicker, 
    TextEditor, 
    UploadPanel, 
    Toolbar, 
    Preview
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  public designState = inject(DesignStateService);
  isSidebarOpen = signal<boolean>(true);
}

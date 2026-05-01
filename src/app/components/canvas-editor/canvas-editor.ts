import { Component, AfterViewInit, ViewChild, ElementRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as fabric from 'fabric';
import { DesignStateService } from '../../services/design-state.service';

@Component({
  selector: 'app-canvas-editor',
  imports: [CommonModule],
  templateUrl: './canvas-editor.html',
  styleUrl: './canvas-editor.scss'
})
export class CanvasEditor implements AfterViewInit {
  @ViewChild('frontCanvas') frontCanvasEl!: ElementRef<HTMLCanvasElement>;
  @ViewChild('backCanvas') backCanvasEl!: ElementRef<HTMLCanvasElement>;

  public designState = inject(DesignStateService);

  ngAfterViewInit() {
    this.initCanvases();
  }

  private initCanvases() {
    // Initialize Front Canvas
    this.designState.frontCanvas = new fabric.Canvas(this.frontCanvasEl.nativeElement, {
      width: 248,
      height: 410,
      preserveObjectStacking: true
    });
    this.setupCanvasEvents(this.designState.frontCanvas);

    // Initialize Back Canvas
    this.designState.backCanvas = new fabric.Canvas(this.backCanvasEl.nativeElement, {
      width: 248,
      height: 410,
      preserveObjectStacking: true
    });
    this.setupCanvasEvents(this.designState.backCanvas);

    // Add some default text to the front canvas
    this.designState.addText('Your Design');
  }

  private setupCanvasEvents(canvas: fabric.Canvas) {
    canvas.on('selection:created', (e) => this.designState.activeObject.set(e.selected?.[0] || null));
    canvas.on('selection:updated', (e) => this.designState.activeObject.set(e.selected?.[0] || null));
    canvas.on('selection:cleared', () => this.designState.activeObject.set(null));
  }
}

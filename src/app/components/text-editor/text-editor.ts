import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DesignStateService } from '../../services/design-state.service';
import * as fabric from 'fabric';

@Component({
  selector: 'app-text-editor',
  imports: [CommonModule, FormsModule],
  templateUrl: './text-editor.html',
  styleUrl: './text-editor.scss'
})
export class TextEditor {
  public designState = inject(DesignStateService);

  get isTextSelected(): boolean {
    const obj = this.designState.activeObject();
    return obj instanceof fabric.IText || obj instanceof fabric.Text;
  }

  get activeTextObject(): fabric.IText | null {
    if (this.isTextSelected) {
      return this.designState.activeObject() as fabric.IText;
    }
    return null;
  }

  updateTextProperty(property: string, event: Event) {
    const obj = this.activeTextObject;
    if (obj) {
      const value = (event.target as HTMLInputElement | HTMLSelectElement).value;
      obj.set({ [property]: property === 'fontSize' ? parseInt(value, 10) : value });
      this.designState.activeCanvas?.renderAll();
    }
  }

  get textFill(): string {
    return (this.activeTextObject?.fill as string) || '#000000';
  }

  get fontSize(): number {
    return (this.activeTextObject?.fontSize as number) || 40;
  }

  get fontFamily(): string {
    return (this.activeTextObject?.fontFamily as string) || 'Outfit';
  }
}

import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DesignStateService } from '../../services/design-state.service';
import * as fabric from 'fabric';

@Component({
  selector: 'app-upload-panel',
  imports: [CommonModule],
  templateUrl: './upload-panel.html',
  styleUrl: './upload-panel.scss'
})
export class UploadPanel {
  public designState = inject(DesignStateService);

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file && file.type.match('image.*')) {
      const reader = new FileReader();
      reader.onload = (f) => {
        const data = f.target?.result as string;
        fabric.Image.fromURL(data).then((img) => {
          img.scaleToWidth(150);
          img.set({ left: 125, top: 150 });
          const canvas = this.designState.activeCanvas;
          if (canvas) {
            canvas.add(img);
            canvas.setActiveObject(img);
            canvas.renderAll();
          }
        });
      };
      reader.readAsDataURL(file);
    }
    // reset input
    event.target.value = '';
  }

  bringForward() {
    const canvas = this.designState.activeCanvas;
    const obj = canvas?.getActiveObject();
    if (canvas && obj) {
      canvas.bringObjectForward(obj);
      canvas.renderAll();
    }
  }

  sendBackward() {
    const canvas = this.designState.activeCanvas;
    const obj = canvas?.getActiveObject();
    if (canvas && obj) {
      canvas.sendObjectBackwards(obj);
      canvas.renderAll();
    }
  }
}

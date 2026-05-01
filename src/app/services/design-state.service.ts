import { Injectable, signal } from '@angular/core';
import * as fabric from 'fabric';

@Injectable({
  providedIn: 'root'
})
export class DesignStateService {
  // Fabric Canvas references for Front and Back
  public frontCanvas: fabric.Canvas | null = null;
  public backCanvas: fabric.Canvas | null = null;

  // Active Canvas based on view
  public get activeCanvas(): fabric.Canvas | null {
    return this.currentView() === 'front' ? this.frontCanvas : this.backCanvas;
  }

  // State Signals
  currentView = signal<'front' | 'back'>('front');
  selectedColor = signal<string>('#ffffff');
  activeObject = signal<fabric.Object | null>(null);

  constructor() { }

  updateColor(color: string) {
    this.selectedColor.set(color);
  }

  switchView(view: 'front' | 'back') {
    this.currentView.set(view);
    // If you need to deselect active objects on view switch:
    this.frontCanvas?.discardActiveObject();
    this.backCanvas?.discardActiveObject();
    this.frontCanvas?.renderAll();
    this.backCanvas?.renderAll();
    
    // Update active object signal
    this.activeObject.set(null);
  }

  addText(text: string = 'New Text') {
    const canvas = this.activeCanvas;
    if (!canvas) return;

    const textObj = new fabric.IText(text, {
      left: 100,
      top: 100,
      fontFamily: 'Outfit',
      fontSize: 40,
      fill: '#000000',
      fontWeight: 'bold'
    });
    
    canvas.add(textObj);
    canvas.setActiveObject(textObj);
    canvas.renderAll();
  }

  removeSelected() {
    const canvas = this.activeCanvas;
    if (!canvas) return;

    const activeObjects = canvas.getActiveObjects();
    if (activeObjects.length) {
      canvas.remove(...activeObjects);
      canvas.discardActiveObject();
      canvas.renderAll();
      this.activeObject.set(null);
    }
  }

  alignSelected(alignment: 'center' | 'left' | 'right') {
    const canvas = this.activeCanvas;
    if (!canvas) return;

    const obj = canvas.getActiveObject();
    if (!obj) return;

    if (alignment === 'center') {
      obj.set({ left: (canvas.width! - obj.getScaledWidth()) / 2 });
    } else if (alignment === 'left') {
      obj.set({ left: 50 }); // Arbitrary padding
    } else if (alignment === 'right') {
      obj.set({ left: canvas.width! - obj.getScaledWidth() - 50 });
    }
    
    obj.setCoords();
    canvas.renderAll();
  }

  async downloadDesign() {
    try {
      this.frontCanvas?.discardActiveObject();
      this.backCanvas?.discardActiveObject();
      this.frontCanvas?.renderAll();
      this.backCanvas?.renderAll();

      // Gather the image data for both views
      const frontDataUrl = await this.exportNative(this.frontCanvas, 'front');
      const backDataUrl = await this.exportNative(this.backCanvas, 'back');

      if (!frontDataUrl && !backDataUrl) {
        alert('Nothing to export!');
        return;
      }

      // Dynamically import jsPDF
      const { jsPDF } = await import('jspdf');

      // Create a PDF with dimensions perfectly matching the T-shirt stage (600x700)
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [600, 700]
      });

      // Add Front View
      if (frontDataUrl) {
        pdf.addImage(frontDataUrl, 'PNG', 0, 0, 600, 700);
      }

      // Add Back View on a new page
      if (backDataUrl) {
        if (frontDataUrl) {
          pdf.addPage([600, 700], 'portrait');
        }
        pdf.addImage(backDataUrl, 'PNG', 0, 0, 600, 700);
      }

      // Trigger the PDF download
      pdf.save('tshirt-design.pdf');

    } catch (err: any) {
      console.error('Export failed', err);
      alert('Failed to export design: ' + err.message);
    }
  }

  private exportNative(fabricCanvas: fabric.Canvas | null, view: string): Promise<string | null> {
    return new Promise((resolve) => {
      if (!fabricCanvas) {
        resolve(null);
        return;
      }

      // Get accurate dimensions from the DOM
      const stageEl = document.getElementById(`${view}-tshirt-stage`);
      const overlayEl = stageEl?.querySelector('.canvas-overlay');
      
      let stageWidth = 600;
      let stageHeight = 700;
      let offsetX = 176;
      let offsetY = 165.5;
      let overlayW = 248;
      let overlayH = 410;

      if (stageEl && overlayEl) {
        const sRect = stageEl.getBoundingClientRect();
        const oRect = overlayEl.getBoundingClientRect();
        stageWidth = sRect.width;
        stageHeight = sRect.height;
        offsetX = oRect.left - sRect.left;
        offsetY = oRect.top - sRect.top;
        overlayW = oRect.width;
        overlayH = oRect.height;
      }

      const offscreen = document.createElement('canvas');
      offscreen.width = stageWidth;
      offscreen.height = stageHeight;
      const ctx = offscreen.getContext('2d');
      if (!ctx) {
        resolve(null);
        return;
      }

      // 1. Draw solid background color
      ctx.fillStyle = this.selectedColor();
      ctx.fillRect(0, 0, stageWidth, stageHeight);

      // 2. Draw T-shirt image with multiply blend mode
      const img = new Image();
      img.onload = () => {
        ctx.globalCompositeOperation = 'multiply';
        // Use object-fit: contain logic to draw image perfectly centered
        const scale = Math.min(stageWidth / img.width, stageHeight / img.height);
        const x = (stageWidth / 2) - (img.width / 2) * scale;
        const y = (stageHeight / 2) - (img.height / 2) * scale;
        ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
        
        ctx.globalCompositeOperation = 'source-over'; // Reset

        // 3. Draw the Fabric Canvas on top
        const fabricImg = new Image();
        fabricImg.onload = () => {
          ctx.drawImage(fabricImg, offsetX, offsetY, overlayW, overlayH);
          resolve(offscreen.toDataURL('image/png', 1.0));
        };
        fabricImg.onerror = () => resolve(null);
        fabricImg.src = fabricCanvas.toDataURL({ format: 'png', multiplier: 2 });
      };
      img.onerror = () => resolve(null);
      img.src = `assets/tshirt-${view}.png`;
    });
  }
}

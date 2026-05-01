import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DesignStateService } from '../../services/design-state.service';

@Component({
  selector: 'app-color-picker',
  imports: [CommonModule],
  templateUrl: './color-picker.html',
  styleUrl: './color-picker.scss'
})
export class ColorPicker {
  public designState = inject(DesignStateService);

  tshirtColors = [
    { name: 'White', value: '#ffffff' },
    { name: 'Black', value: '#1a1a1a' },
    { name: 'Navy', value: '#1e3a8a' },
    { name: 'Red', value: '#ef4444' },
    { name: 'Forest', value: '#14532d' },
    { name: 'Gold', value: '#fbbf24' },
    { name: 'Purple', value: '#7e22ce' },
    { name: 'Sky', value: '#0ea5e9' }
  ];
}

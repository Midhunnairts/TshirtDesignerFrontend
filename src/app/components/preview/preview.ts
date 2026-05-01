import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DesignStateService } from '../../services/design-state.service';

@Component({
  selector: 'app-preview',
  imports: [CommonModule],
  templateUrl: './preview.html',
  styleUrl: './preview.scss'
})
export class Preview {
  public designState = inject(DesignStateService);
}

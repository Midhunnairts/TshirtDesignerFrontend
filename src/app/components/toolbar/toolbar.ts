import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DesignStateService } from '../../services/design-state.service';

@Component({
  selector: 'app-toolbar',
  imports: [CommonModule],
  templateUrl: './toolbar.html',
  styleUrl: './toolbar.scss'
})
export class Toolbar {
  public designState = inject(DesignStateService);
}

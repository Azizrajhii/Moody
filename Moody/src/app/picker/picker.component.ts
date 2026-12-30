import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgFor, NgIf, NgStyle, TitleCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../reveal.directive';

export interface PickerItem {
  title: string;
  path: string;
  background_color: string;
  icon: string;
}

/**
 * One step of the playlist builder (mood → genre → activity → tempo).
 * Picking a tile emits its title and navigates to the next step.
 */
@Component({
  selector: 'app-picker',
  standalone: true,
  imports: [NgFor, NgIf, NgStyle, RouterLink, TitleCasePipe, RevealDirective],
  templateUrl: './picker.component.html',
  styleUrl: './picker.component.css'
})
export class PickerComponent {
  @Input() step = 1;
  @Input() eyebrow = '';
  @Input() title = '';
  @Input() subtitle = '';
  @Input() items: PickerItem[] = [];
  @Input() nextLink = '/generated-songs';
  @Output() picked = new EventEmitter<string>();

  steps = ['Mood', 'Genre', 'Activity', 'Tempo'];

  pick(item: PickerItem) {
    this.picked.emit(item.title);
  }
}

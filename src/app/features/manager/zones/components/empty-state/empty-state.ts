import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.css'
})
export class EmptyStateComponent {
  @Input() icon = 'exclamation-triangle';
  @Input() title = 'Aucun élément trouvé';
  @Input() description = 'Il n\'y a aucun élément à afficher pour le moment.';
  @Input() actionText?: string;
  @Input() showAction = false;
}

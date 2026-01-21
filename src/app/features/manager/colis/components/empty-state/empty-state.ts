import { Component } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <div class="flex flex-col items-center justify-center py-16 px-4 text-center">
      <svg class="w-16 h-16 text-gray-400 dark:text-gray-500 mb-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M19 3H4.99c-1.11 0-1.98.9-1.98 2L3 19c0 1.1.88 2 1.99 2H19c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 12h-4c0 1.66-1.35 3-3 3s-3-1.34-3-3H4.99V5H19v10z"/>
      </svg>
      <h3 class="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-2">Aucun colis trouvé</h3>
      <p class="text-gray-500 dark:text-gray-400 max-w-md">Aucun colis ne correspond à vos critères de recherche.</p>
    </div>
  `,
  styles: ``
})
export class EmptyStateComponent {}

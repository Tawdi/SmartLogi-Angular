import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZoneModel } from '../../../../../core/models/master/zone.model';
import { UiButtonComponent } from '../../../../../shared/ui-components';

@Component({
  selector: 'app-zone-table',
  standalone: true,
  imports: [CommonModule, UiButtonComponent],
  templateUrl: './zone-table.html',
  styleUrl: './zone-table.css'
})
export class ZoneTableComponent {
  @Input() zones: ZoneModel[] = [];
  @Input() loading = false;

  @Output() view = new EventEmitter<ZoneModel>();
  @Output() edit = new EventEmitter<ZoneModel>();
  @Output() delete = new EventEmitter<string>();

  onView(zone: ZoneModel): void {
    this.view.emit(zone);
  }

  onEdit(zone: ZoneModel): void {
    this.edit.emit(zone);
  }

  onDelete(zoneId: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette zone ?')) {
      this.delete.emit(zoneId);
    }
  }

  trackByZoneId(index: number, zone: ZoneModel): string {
    return zone.id;
  }
}

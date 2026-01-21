import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DriverModel } from '../../../../../core/models/master/driver.model';
import { ZoneModel } from '../../../../../core/models/master/zone.model';

@Component({
  selector: 'app-driver-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './driver-table.component.html',
  styleUrl: './driver-table.component.css'
})
export class DriverTableComponent {
  @Input() drivers: DriverModel[] = [];
  @Input() availableZones: ZoneModel[] = [];
  @Input() loading = false;

  @Output() view = new EventEmitter<DriverModel>();
  @Output() edit = new EventEmitter<DriverModel>();
  @Output() delete = new EventEmitter<string>();

  onView(driver: DriverModel): void {
    this.view.emit(driver);
  }

  onEdit(driver: DriverModel): void {
    this.edit.emit(driver);
  }

  onDelete(driverId: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce chauffeur ?')) {
      this.delete.emit(driverId);
    }
  }

  getZone(zoneId?: string): ZoneModel | undefined {
    if (!zoneId) return undefined;
    return this.availableZones.find(zone => zone.id === zoneId);
  }
}

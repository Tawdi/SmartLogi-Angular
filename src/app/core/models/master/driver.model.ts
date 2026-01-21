import {PersonneModel} from '../shared/personne.model';

export interface DriverModel extends PersonneModel<string> {
  zoneAssigneeId?: string;
  zoneAssigneeNom?: string;
  vehicule?: string;
}

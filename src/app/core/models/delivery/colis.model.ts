import {BaseStringModel} from '../base.model';
import {ClientModel} from '../master/client.model';
import {DriverModel} from '../master/driver.model';
import {RecipientModel} from '../master/recipient.model';
import {ProductModel} from './product.model';
import {ZoneModel} from '../master/zone.model';
import {AddressModel} from '../shared/address.model';

export interface ColisModel extends BaseStringModel {
  reference: string;
  poids: string;
  description: string;
  statut: ColisStatus;
  priorite: Priorite;
  expediteur:ClientModel;
  livreur?:DriverModel;
  destinataire:RecipientModel;
  products?: ProductModel[];
  zone:ZoneModel;
  adresseLivraison: AddressModel;

}

export enum ColisStatus {
  CREATED = 'CREATED',
  COLLECTED = 'COLLECTED',
  IN_STOCK = 'IN_STOCK',
  IN_TRANSIT = 'IN_TRANSIT',
  DELIVERED = 'DELIVERED',
}

export enum Priorite {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

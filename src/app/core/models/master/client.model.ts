import {PersonneModel} from '../shared/personne.model';

export interface ClientModel extends PersonneModel<string> {
  ville: string;
  rue: string;
  codePostal: string;
}

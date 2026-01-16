import {PersonneModel} from '../shared/personne.model';

export interface RecipientModel extends PersonneModel<string> {
  ville: string;
  rue: string;
  codePostal: string;
}

import {BaseStringModel} from '../base.model';

export interface ZoneModel extends BaseStringModel {
  name: string;
  codePostal: string;
}

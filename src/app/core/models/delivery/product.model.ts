import {BaseStringModel} from '../base.model';

export interface ProductModel extends BaseStringModel{
  nom:string;
  categorie:string;
  poids:string;
  prix:number
}

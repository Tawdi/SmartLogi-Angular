import {BaseStringModel} from '../base.model';

export interface ProductModel extends BaseStringModel{
  nom: string;
  categorie: string;
  poids: number;
  prix: number;
}

export interface ProductRequestDTO {
  nom: string;
  categorie: string;
  poids: number;
  prix: number;
}

export interface ProduitColisDTO {
  productId: string;
  quantite: number;
  prix: number;
}

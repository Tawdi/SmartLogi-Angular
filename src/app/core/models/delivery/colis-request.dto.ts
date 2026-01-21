import { Priorite } from './colis.model';
import { ProduitColisDTO } from './product.model';

export interface ColisRequestDTO {
  reference: string;
  poids: number;
  description?: string;
  priorite: Priorite;
  expediteurId: string;
  destinataireId: string;
  zoneId: string;
  productList?: ProduitColisDTO[];
  ville: string;
  rue?: string;
  codePostal: string;
}

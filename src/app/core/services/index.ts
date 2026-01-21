// Services Barrel File
export * from './base.service';
export * from './auth.service';
export * from './client.service';
export * from './product.service';
export * from './driver.service';
export * from './recipient.service';
export * from './zone.service';
export * from './colis.service';

// Re-export models for convenience
export type { Page } from '../models/spring';

// Re-export interfaces for convenience
export type {
  AuthenticationRequest,
  AuthenticationResponse,
  UserInfo
} from './auth.service';

export type {
  ClientRequestDTO,
  RegisterClientRequestDTO
} from './client.service';

export type {
  ProductRequestDTO
} from '../models/delivery/product.model';

export type {
  DriverRequestDTO
} from './driver.service';

export type {
  RecipientRequestDTO
} from './recipient.service';

export type {
  ZoneRequestDTO
} from './zone.service';

export type {
  ColisResponseDTO,
  UpdateStatusRequest,
  AssignerLivreurRequestDTO,
  ColisProductResponseDTO,
  SyntheseDTOString,
  SyntheseDTOColisStatus,
  SyntheseDTOPriorite,
  HistoriqueLivraisonResponseDTO
} from './colis.service';

export type {
  ColisRequestDTO
} from '../models/delivery/colis-request.dto';

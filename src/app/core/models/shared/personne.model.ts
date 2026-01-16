import {BaseModel} from '../base.model';

export interface PersonneModel<I> extends BaseModel<I> {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
}

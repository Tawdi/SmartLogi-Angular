export interface FilterConfig {
  search?: string;           // ?search=john
  filters?: FilterItem[];    // ?filter=field:op:value
}


export interface FilterItem {
  field: string;             // status, weight, client.nom
  op: FilterOperation;       // eq, neq, gt, lt, like, in
  value: any;                // string, number, date
}

export type FilterOperation =
  | 'eq' | 'neq' | 'like' | 'in' | 'gt' | 'lt'
  | 'gte' | 'lte' | 'between';

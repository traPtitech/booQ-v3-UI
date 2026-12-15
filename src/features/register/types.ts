export type RegisterMethod = 'search' | 'barcode' | 'manual';

export interface RegisterFormValues {
  name: string;
  description: string;
  tags: string[];
  equipment: boolean;
}

export function emptyForm(): RegisterFormValues {
  return {
    name: '',
    description: '',
    tags: [],
    equipment: false,
  };
}

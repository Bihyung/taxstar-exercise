// Type definitions for the application

export interface Entity {
  id: string;
  name: string;
  trn: string;
  address: string;
  created_at: string;
}

export interface Invoice {
  id: string;
  entity_id: string;
  invoice_number: string;
  amount: number;
  status: 'pending' | 'paid' | 'overdue';
  created_at: string;
}

export interface EntityFormData {
  name: string;
  trn: string;
  address: string;
}

export interface LoginFormData {
  email: string;
  password: string;
}
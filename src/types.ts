export type ApplicationStatus =
  | 'Новая'
  | 'Подтверждена'
  | 'В работе'
  | 'Выполнена'
  | 'Отменена';

export interface Service {
  id: string;
  title: string;
  description: string;
  category: string;
  duration: number;
  price: number;
}

export interface Client {
  id: number;
  full_name: string;
  phone: string;
  email: string;
}

export interface ApplicationItem {
  id?: number;
  service_id: string;
  title: string;
  price: number;
  quantity: number;
  line_total: number;
}

export interface ApplicationItemInput {
  service_id: string;
  quantity: number;
}

export interface StatusHistoryItem {
  id: number;
  status: ApplicationStatus;
  changed_at: string;
  note: string;
}

export interface Application {
  id: number;
  number: string;
  client: Client;
  items: ApplicationItem[];
  visit_date: string;
  visit_time: string;
  comment: string;
  total_price: number;
  status: ApplicationStatus;
  created_at: string;
  history: StatusHistoryItem[];
}

export interface CreateApplicationInput {
  full_name: string;
  phone: string;
  email: string;
  visit_date: string;
  visit_time: string;
  comment: string;
  items: ApplicationItemInput[];
}

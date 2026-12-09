import axios from 'axios';
import type {
  Application,
  ApplicationStatus,
  CreateApplicationInput,
  Service,
} from './types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  timeout: 10000,
});

export async function getServices(): Promise<Service[]> {
  const response = await api.get<Service[]>('/services');
  return response.data;
}

export async function createApplication(data: CreateApplicationInput): Promise<Application> {
  const response = await api.post<Application>('/applications', data);
  return response.data;
}

export async function findApplication(number: string): Promise<Application> {
  const response = await api.get<Application>(`/applications/${encodeURIComponent(number)}`);
  return response.data;
}

export async function getAdminApplications(): Promise<Application[]> {
  const response = await api.get<Application[]>('/admin/applications');
  return response.data;
}

export async function changeApplicationStatus(
  id: number,
  status: ApplicationStatus,
): Promise<Application> {
  const response = await api.patch<Application>(`/admin/applications/${id}/status`, {
    status,
  });
  return response.data;
}

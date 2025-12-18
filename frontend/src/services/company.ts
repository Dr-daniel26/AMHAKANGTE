import api from './api'

export interface CompanyInfo {
  id?: number;
  name: string;
  logo?: string;
  logo_url?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  active_card_design?: number;
  active_card_design_detail?: {
    id: number;
    name: string;
    primary_color: string;
    secondary_color?: string;
  };
}

export const companyService = {
  get: () => api.get<CompanyInfo>('/auth/company/'),
  
  update: (data: FormData) => 
    api.post<CompanyInfo>('/auth/company/', data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  
  setDesign: (designId: number) =>
    api.post<CompanyInfo>('/auth/company/set_design/', { design_id: designId }),
}

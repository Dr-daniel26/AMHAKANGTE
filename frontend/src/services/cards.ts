import api from './api'

export interface CardDesign {
  id: number
  name: string
  primary_color: string
  secondary_color: string
  logo?: string
  is_active: boolean
  is_locked: boolean
}

export interface EmployeeCard {
  id: number;
  employee: number;
  employee_name: string;
  design: number;
  design_detail?: CardDesign;
  qr_code_data?: string;
  card_front?: string;
  card_back?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
}

export const cardService = {
  // Card designs (registered under router 'designs')
  designs: () =>
    api.get('/cards/designs/'),

  getActiveDesign: () =>
    api.get('/cards/designs/active/'),

  lockDesign: (id: number) =>
    api.post(`/cards/designs/${id}/lock/`),

  unlockDesign: (id: number) =>
    api.post(`/cards/designs/${id}/unlock/`),

  // Employee card generation is on the employee-cards viewset
  generateCard: (employeeId: number) =>
    api.post('/cards/employee-cards/generate_card/', { employee_id: employeeId }),

  // Retrieve a specific employee-card by pk (if needed)
  getCard: (cardId: number) =>
    api.get(`/cards/employee-cards/${cardId}/`),

  // Liste les cartes d'un employé
  listByEmployee: (employeeId: number) =>
    api.get(`/cards/employee-cards/?employee=${employeeId}`),

  // Liste toutes les cartes générées
  employeeCards: () =>
    api.get('/cards/employee-cards/'),

  // Create a card with full payload (frontend-generated)
  createCard: (payload: any) =>
    api.post('/cards/employee-cards/', payload),
}

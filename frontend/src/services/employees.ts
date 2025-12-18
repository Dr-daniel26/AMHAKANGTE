import api from './api'

export interface Employee {
  id: number
  first_name: string
  last_name: string
  gender: string
  photo: string
  position: number
  department: number
  access_priority: number
  phone: string
  email: string
  date_hired: string
  status: string
}

export const employeeService = {
  list: (params?: any) =>
    api.get('/employees/employees/', { params }),
  
  get: (id: number) =>
    api.get(`/employees/employees/${id}/`),
  
  create: (data: FormData) =>
    api.post('/employees/employees/', data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  
  update: (id: number, data: FormData) =>
    api.patch(`/employees/employees/${id}/`, data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  
  delete: (id: number) =>
    api.delete(`/employees/employees/${id}/`),
  
  departments: () =>
    api.get('/employees/departments/'),
  
  positions: () =>
    api.get('/employees/positions/'),
  
  priorities: () =>
    api.get('/employees/priorities/'),
}

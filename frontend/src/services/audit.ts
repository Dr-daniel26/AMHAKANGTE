import api from './api'

export interface AccessLog {
  id: number
  employee: number
  employee_name: string
  movement_type: string
  location: string
  status: string
  access_time: string
}

export const auditService = {
  getLogs: (params?: any) =>
    api.get('/audit/logs/', { params }),
  
  logAccess: (data: any) =>
    api.post('/audit/logs/log_access/', data),
  
  lastEntry: (location: string) =>
    api.get('/audit/logs/last_entry/', { params: { location } }),
  
  employeeHistory: (employeeId: number, params?: any) =>
    api.get('/audit/logs/employee_history/', { 
      params: { employee_id: employeeId, ...params } 
    }),
  
  dailyReport: (date?: string) =>
    api.get('/audit/logs/daily_report/', { params: { date } }),
}

import api from './api'

export interface LoginRequest {
  username: string
  password: string
}

export interface ChangePasswordRequest {
  old_password: string
  new_password: string
  new_password_confirm: string
}

export const authService = {
  login: (credentials: LoginRequest) =>
    api.post('/auth/auth/login/', credentials),
  
  changePassword: (data: ChangePasswordRequest) =>
    api.post('/auth/auth/change_password/', data),
  
  getCurrentUser: () =>
    api.get('/auth/auth/me/'),
}

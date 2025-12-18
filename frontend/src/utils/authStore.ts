
import { create } from 'zustand'

interface User {
	id: number
	username: string
	email?: string
	role?: string
	password_changed?: boolean
}

interface AuthStore {
	user: User | null
	isAuthenticated: boolean
	isLoading: boolean
	error: string | null
	login: (username: string, password: string) => Promise<void>
	logout: () => void
	changePassword: (oldPassword: string, newPassword: string) => Promise<void>
	getCurrentUser: () => Promise<void>
}

// Minimal auth store: unlocked frontend. Methods are no-op but keep API compatibility.
export const useAuthStore = create<AuthStore>((set) => ({
	user: null,
	isAuthenticated: true,
	isLoading: false,
	error: null,

	login: async () => {
		// no-op: frontend unlocked
		set({ isAuthenticated: true })
	},

	logout: () => {
		// no-op
		set({ isAuthenticated: false, user: null })
	},

	changePassword: async () => {
		// no-op
	},

	getCurrentUser: async () => {
		// no-op, leave user null
	},
}))

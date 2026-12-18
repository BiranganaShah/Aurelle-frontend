import { create } from 'zustand'
import type { IUser } from '../types/user'
import {devtools, persist} from "zustand/middleware"





interface AuthStore {
    user: IUser | null
    setUser: (user: IUser|null)=>void
}





const useAuthStore = create<AuthStore>()(
  devtools(
    persist(
      (set) => ({
        user: null,
        setUser: (user) => set({ user }),
      }),
      {
        name: 'auth-user',
      }
    )
  )
)




export default useAuthStore
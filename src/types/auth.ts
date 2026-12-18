import type { IUser } from "./user"



export type IRole = 'USER' | 'ADMIN'

export interface LoginPayload {
    email:string
    password:string
}



export interface LoginResponse{
    accessToken:string
    refreshToken:string
    user:IUser
}


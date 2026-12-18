export interface IUser {
    createdAt:string
    email:string
    isVerified:boolean
    name:string
    role: 'USER' | 'ADMIN'
    updatedAt:string
    __v:number
    _id:string
    imageUrl?: string
}




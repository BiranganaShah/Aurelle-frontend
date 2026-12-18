import { useEffect } from "react"
import { Navigate, Outlet } from "react-router-dom"
import { TOKEN_NAMES } from "../constants/tokenName"
import { Cookies } from 'react-cookie'
import { useGetMe } from "../hook/api/useAuth"
import useAuthStore from "../store/authStore"
import type { IRole } from "../types/auth"

const cookies = new Cookies()

const AuthGuard = ({allowedRoles}:{allowedRoles: IRole[]}) => {
  const accessToken = cookies.get(TOKEN_NAMES.ACCESS_TOKEN)
  const { setUser } = useAuthStore()



  const { data: user, isLoading, isError } = useGetMe({
    enabled: !!accessToken,
  })

  useEffect(() => {
    if (user) setUser(user)
  }, [user, setUser])

  if (!accessToken || isError) {
    return <Navigate to="/login" />
  }

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center text-gray-400 text-sm">
        Loading...
      </div>
    )
  }

  if (user && !allowedRoles.includes(user.role as IRole)) {
    return <Navigate to="/unauthorized" />
  }

  return <Outlet />
}

export default AuthGuard
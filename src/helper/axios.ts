import axios from "axios"
import { environments } from "../config/environments"
import { TOKEN_NAMES } from "../constants/tokenName"
import {  Cookies } from 'react-cookie';
import useAuthStore from "../store/authStore"


const cookies = new Cookies()



const api = axios.create({
    baseURL:environments?.apiUrl,
    headers:{
        'Content-Type':'application/json'
    }
})


api.interceptors.request.use((config) => {
    const accessToken = cookies.get(TOKEN_NAMES.ACCESS_TOKEN);

    if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
    } else {
        delete config.headers.Authorization;
    }

    return config;
});



api.interceptors.response.use((response)=>{
const accessToken = response?.data?.data?.accessToken
const refreshToken = response?.data?.data?.refreshToken

if (accessToken) cookies.set(TOKEN_NAMES.ACCESS_TOKEN, accessToken)
if (refreshToken) cookies.set(TOKEN_NAMES.REFRESH_TOKEN, refreshToken)

    return response

}, async (err)=>{
    const accessTokenExpired = err?.response?.data?.status_message === 'TOKEN_EXPIRED'

    if (accessTokenExpired) {
        const refreshToken = cookies.get(TOKEN_NAMES.REFRESH_TOKEN)

        if (!refreshToken) {
            cookies.remove(TOKEN_NAMES.ACCESS_TOKEN)
            cookies.remove(TOKEN_NAMES.REFRESH_TOKEN)
            useAuthStore.getState().setUser(null)
            window.location.href = '/login'
            return Promise.reject(err)
        }

        try {
            const { data } = await axios.post(
                `${environments.apiUrl}/auth/refresh`,
                { token:refreshToken }
            )

            const newAccessToken = data?.data?.accessToken
            const newRefreshToken = data?.data?.refreshToken

            if (newAccessToken) cookies.set(TOKEN_NAMES.ACCESS_TOKEN, newAccessToken)
            if (newRefreshToken) cookies.set(TOKEN_NAMES.REFRESH_TOKEN, newRefreshToken)

            err.config.headers.Authorization = `Bearer ${newAccessToken}`
            return api.request(err.config)
        } catch {
            cookies.remove(TOKEN_NAMES.ACCESS_TOKEN)
            cookies.remove(TOKEN_NAMES.REFRESH_TOKEN)
            useAuthStore.getState().setUser(null)
            window.location.href = '/login'
        }
    }

    return Promise.reject(err)
})





export default api

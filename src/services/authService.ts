import { Cookies } from "react-cookie";
import { TOKEN_NAMES } from "../constants/tokenName";
import type { LoginPayload, LoginResponse } from "../types/auth";
import { BaseService } from "./baseService";
export interface RegisterPayload {
    name: string;
    email: string;
    password: string;
}

class AuthService extends BaseService {
    constructor(){
        super('/auth')
    }

    /// login
    async login (payload:LoginPayload):Promise<LoginResponse> {
        const resp = await this.http.post(`${this.endpoint}/login`, payload)
        return this.getData<LoginResponse>(resp?.data)
    }
    //register
    async register(payload: RegisterPayload) {
    const resp = await this.http.post(
        `${this.endpoint}/register`,
        payload
    );

    return this.getData(resp);
}
// Verify Email
async verifyEmail(token: string) {
    const resp = await this.http.post(
        `${this.endpoint}/verify-email`,
        { token }
    );

    return this.getData(resp);
}

// Logout

async logout() {
    const cookies = new Cookies();
    const refreshToken = cookies.get(TOKEN_NAMES.REFRESH_TOKEN);

    const resp = await this.http.post(
        `${this.endpoint}/logout`,
        { token: refreshToken }
    );

    return this.getData(resp);
}
// Get logged-in user
async me() {
    const resp = await this.http.get(`${this.endpoint}/me`);
    return resp.data.data;
}
// Change Password
async changePassword(payload: {
    currentPassword: string;
    newPassword: string;
}) {
    const resp = await this.http.patch(
        `${this.endpoint}/change-password`,
        payload
    );

    return this.getData(resp);
}

// Forgot Password
async forgotPassword(payload: { email: string }) {
    const resp = await this.http.post(
        `${this.endpoint}/forgot-password`,
        payload
    );

    return this.getData(resp);
}
// Step 2: check the 6 digit code, returns a short-lived token for step 3
async verifyResetCode(payload: { email: string; code: string }): Promise<{ resetToken: string }> {
    const resp = await this.http.post(
        `${this.endpoint}/verify-reset-code`,
        payload
    );

    return resp.data.data;
}

// Step 3: set the new password
async resetPassword(payload: {
    token: string;
    newPassword: string;
}) {
    const resp = await this.http.post(
        `${this.endpoint}/reset-password`,
        payload
    );

    return this.getData(resp);
}
}



export const authService = new AuthService()
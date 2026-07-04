import { apiClient } from "./client";

export type MfaMethod = "password" | "camera" | "camera_voice";

export type LoginPayload = {
    email: string;
    password: string;
};

export type LoginResponse = {
    access_token: string | null;
    token_type: string;
    requires_biometric_verification: boolean;
    mfa_method: MfaMethod;
    biometric_challenge_token: string | null;
};

export type RegisterPayload = {
    email: string;
    password: string;
    mfa_method: MfaMethod;
};

export type RegisterResponse = {
    id: number;
    email: string;
    role: string;
    is_active: boolean;
};

export type BiometricVerifyPayload = {
    challenge_token: string;
    camera_verified: boolean;
    voice_verified: boolean;
};

export async function login(payload: LoginPayload): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>("/auth/login", payload);
    return response.data;
}

export async function register(payload: RegisterPayload): Promise<RegisterResponse> {
    const response = await apiClient.post<RegisterResponse>("/auth/register", payload);
    return response.data;
}

export async function verifyBiometric(payload: BiometricVerifyPayload): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>("/auth/biometric/verify", payload);
    return response.data; 
}

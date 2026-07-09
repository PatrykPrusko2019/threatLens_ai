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
    requires_biometric_enrollment: boolean;
    mfa_method: MfaMethod;
    biometric_challenge_token: string | null;
    biometric_enrollment_token: string | null;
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
    mfa_method: MfaMethod;
    is_active: boolean;
    requires_biometric_enrollment: boolean;
    biometric_enrollment_token: string | null;
};

export type BiometricVerifyPayload = {
    challenge_token: string;
    face_sample?: string | null;
    voice_sample?: string | null;
};

export type BiometricEnrollPayload = {
    enrollment_token: string;
    face_sample?: string | null;
    voice_sample?: string | null;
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

export async function enrollBiometric(payload: BiometricEnrollPayload): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>("/auth/biometric/enroll", payload);
    return response.data;
}
import { Route, Routes } from "react-router-dom";

import { AppLayout } from "../layouts/AppLayout";
import { AlertsPage } from "../pages/AlertsPage";
import { DashboardPage } from "../pages/DashboardPage";
import { EventsPage } from "../pages/EventsPage";
import { LoginPage } from "../pages/LoginPage";
import { ProtectedRoute } from "./ProtectedRoute";
import { AiDetectionPage } from "../pages/AiDetectionPage";
import { RegisterPage } from "../pages/RegisterPage";
import { BiometricLoginPage } from "../pages/BiometricLoginPage";
import { BiometricEnrollPage } from "../pages/BiometricEnrollPage";

export function App() {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/biometric-login" element={<BiometricLoginPage />} />
            <Route path="/biometric-enroll" element={<BiometricEnrollPage />} />

            <Route 
                element={
                    <ProtectedRoute>
                        <AppLayout />
                    </ProtectedRoute>
                }
            >
                <Route path="/" element={<DashboardPage />} />
                <Route path="/alerts" element={<AlertsPage />} />
                <Route path="/events" element={<EventsPage />} />
                <Route path="/ai-detection" element={<AiDetectionPage />} />
            </Route>
        </Routes>
    );
}
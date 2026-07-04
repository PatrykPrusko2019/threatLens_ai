import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Mic, ShieldCheck } from "lucide-react";

import { verifyBiometric } from "../api/authApi";
import type { MfaMethod } from "../api/authApi";
import { saveAccessToken } from "../app/auth";

export function BiometricLoginPage() {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [cameraStarted, setCameraStarted] = useState(false);
  const [cameraVerified, setCameraVerified] = useState(false);
  const [voiceVerified, setVoiceVerified] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const challengeToken = sessionStorage.getItem("biometric_challenge_token");
  const mfaMethod = useMemo(() => {
    return (
      sessionStorage.getItem("biometric_mfa_method") ?? "password"
    ) as MfaMethod;
  }, []);

  const requiresVoice = mfaMethod === "camera_voice";

  async function startCamera() {
    setError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      setCameraStarted(true);
    } catch {
      setError("Camera access was blocked or is not available.");
    }
  }

  function confirmCameraCheck() {
    setCameraVerified(true);
  }

  function confirmVoiceCheck() {
    setVoiceVerified(true);
  }

  async function handleVerify() {
    setError(null);

    if (!challengeToken) {
      setError("Missing biometric challenge token. Please log in again.");
      return;
    }

    if (!cameraVerified) {
      setError("Camera verification is required.");
      return;
    }

    if (requiresVoice && !voiceVerified) {
      setError("Voice verification is required.");
      return;
    }

    setIsVerifying(true);

    try {
      const response = await verifyBiometric({
        challenge_token: challengeToken,
        camera_verified: cameraVerified,
        voice_verified: voiceVerified,
      });

      if (!response.access_token) {
        setError("Biometric verification failed.");
        return;
      }

      saveAccessToken(response.access_token);
      sessionStorage.removeItem("biometric_challenge_token");
      sessionStorage.removeItem("biometric_mfa_method");

      navigate("/");
    } catch {
      setError("Biometric verification failed.");
    } finally {
      setIsVerifying(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-3">
            <ShieldCheck className="text-cyan-400" size={28} />
            <h1 className="text-2xl font-semibold">Biometric verification</h1>
          </div>

          <p className="text-sm text-slate-400">
            Complete the additional security step required for this account.
            This is an MVP verification flow prepared for future face and voice
            recognition models.
          </p>
        </div>

        <div className="mb-6 rounded-xl border border-slate-800 bg-slate-950 p-4">
          <p className="text-sm text-slate-400">Required method</p>
          <p className="mt-1 font-medium">
            {mfaMethod === "camera"
              ? "Password + camera"
              : "Password + camera + voice"}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="mb-4 flex items-center gap-2">
              <Camera className="text-cyan-400" size={20} />
              <h2 className="font-medium">Camera check</h2>
            </div>

            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="mb-4 h-48 w-full rounded-lg bg-black object-cover"
            />

            <div className="flex gap-3">
              <button
                type="button"
                onClick={startCamera}
                className="rounded-lg bg-slate-800 px-4 py-2 text-sm hover:bg-slate-700"
              >
                Start camera
              </button>

              <button
                type="button"
                onClick={confirmCameraCheck}
                disabled={!cameraStarted}
                className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Confirm
              </button>
            </div>

            {cameraVerified && (
              <p className="mt-3 text-sm text-emerald-400">
                Camera step confirmed.
              </p>
            )}
          </div>

          {requiresVoice && (
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
              <div className="mb-4 flex items-center gap-2">
                <Mic className="text-cyan-400" size={20} />
                <h2 className="font-medium">Voice check</h2>
              </div>

              <p className="mb-4 text-sm text-slate-400">
                Say a short phrase and confirm the voice step. Real speaker
                verification will be connected in a future backend model.
              </p>

              <button
                type="button"
                onClick={confirmVoiceCheck}
                className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950"
              >
                Confirm voice
              </button>

              {voiceVerified && (
                <p className="mt-3 text-sm text-emerald-400">
                  Voice step confirmed.
                </p>
              )}
            </div>
          )}
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-800 bg-red-950 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleVerify}
          disabled={isVerifying}
          className="mt-8 w-full rounded-xl bg-cyan-500 px-4 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isVerifying ? "Verifying..." : "Complete verification"}
        </button>
      </div>
    </div>
  );
}
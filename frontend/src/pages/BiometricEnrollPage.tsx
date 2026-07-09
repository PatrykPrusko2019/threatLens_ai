import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Mic, ShieldCheck } from "lucide-react";

import { enrollBiometric } from "../api/authApi";
import type { MfaMethod } from "../api/authApi";
import { saveAccessToken } from "../app/auth";

const MIN_VOICE_RECORDING_MS = 1500;
const MIN_FACE_SAMPLE_LENGTH = 3000;
const MIN_VOICE_SAMPLE_LENGTH = 1000;

export function BiometricEnrollPage() {
    const navigate = useNavigate();

    const videoRef = useRef<HTMLVideoElement | null>(null);
    const cameraStreamRef = useRef<MediaStream | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const voiceRecordingStartedAtRef = useRef<number | null>(null);

    const [cameraStarted, setCameraStarted] = useState(false);
    const [faceSample, setFaceSample] = useState<string | null>(null);

    const [isRecordingVoice, setIsRecordingVoice] = useState(false);
    const [voiceSample, setVoiceSample] = useState<string | null>(null);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const enrollmentToken = sessionStorage.getItem("biometric_enrollment_token");

    const mfaMethod = useMemo(() => {
        return (
            sessionStorage.getItem("biometric_mfa_method") ?? "password"
        ) as MfaMethod;
    }, []);

    const requiresVoice = mfaMethod === "camera_voice";

    async function startCamera() {
        setError(null);
        setFaceSample(null);

        try {
            cameraStreamRef.current?.getTracks().forEach((track) => track.stop());

            const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: false,
            });

            cameraStreamRef.current = stream;

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play();
            }

            setCameraStarted(true);
        } catch {
            setCameraStarted(false);
            setError("Camera access was blocked or is not available.");
        }
    }

    function captureFaceSample() {
        setError(null);

        const video = videoRef.current;

        if (!cameraStarted || !cameraStreamRef.current || !video) {
            setError("Start the camera before capturing a face sample.");
            return;
        }

        if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
            setError("Camera stream is not ready yet. Wait a moment and try again.");
            return;
        }

        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const context = canvas.getContext("2d");

        if (!context) {
            setError("Could not capture camera frame.");
            return;
        }

        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);

        if (dataUrl.length < MIN_FACE_SAMPLE_LENGTH) {
            setError("Captured face sample is empty. Keep your face visible and try again.");
            return;
        }

        setFaceSample(dataUrl);
    }

    async function startVoiceRecording() {
        setError(null);
        setVoiceSample(null);

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
                video: false,
            });

            audioChunksRef.current = [];
            voiceRecordingStartedAtRef.current = Date.now();

            const recorder = new MediaRecorder(stream);
            mediaRecorderRef.current = recorder;

            recorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            recorder.onstop = () => {
                setIsRecordingVoice(false);

                const recordingDurationMs = voiceRecordingStartedAtRef.current
                    ? Date.now() - voiceRecordingStartedAtRef.current
                    : 0;

                const audioBlob = new Blob(audioChunksRef.current, {
                    type: "audio/webm",
                });

                stream.getTracks().forEach((track) => track.stop());

                if (
                    recordingDurationMs < MIN_VOICE_RECORDING_MS ||
                    audioBlob.size < MIN_VOICE_SAMPLE_LENGTH
                ) {
                    setVoiceSample(null);
                    setError("Voice sample is too short. Record at least 2 seconds.");
                    return;
                }

                const reader = new FileReader();

                reader.onloadend = () => {
                    const result = reader.result as string;

                    if (!result || result.length < MIN_VOICE_SAMPLE_LENGTH) {
                        setVoiceSample(null);
                        setError("Voice sample is empty. Record again.");
                        return;
                    }

                    setVoiceSample(result);
                };

                reader.readAsDataURL(audioBlob);
            };

            recorder.start();
            setIsRecordingVoice(true);
        } catch {
            setIsRecordingVoice(false);
            setError("Microphone access was blocked or is not available.");
        }
    }

    function stopVoiceRecording() {
        const recorder = mediaRecorderRef.current;

        if (!recorder || recorder.state === "inactive") {
            setError("Start recording before stopping the voice sample.");
            return;
        }

        recorder.stop();
    }

    async function handleEnroll() {
        setError(null);

        if (!enrollmentToken) {
            setError("Missing biometric enrollment token. Please log in again.");
            return;
        }

        if (!faceSample) {
            setError("Face sample is required.");
            return;
        }

        if (requiresVoice && !voiceSample) {
            setError("Voice sample is required.");
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await enrollBiometric({
                enrollment_token: enrollmentToken,
                face_sample: faceSample,
                voice_sample: requiresVoice ? voiceSample : null,
            });

            if (!response.access_token) {
                setError("Biometric enrollment failed.");
                return;
            }

            saveAccessToken(response.access_token);

            sessionStorage.removeItem("biometric_enrollment_token");
            sessionStorage.removeItem("biometric_mfa_method");

            navigate("/");
        } catch {
            setError("Biometric enrollment failed.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
            <div className="mx-auto max-w-3xl rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
                <div className="mb-8">
                    <div className="mb-3 flex items-center gap-3">
                        <ShieldCheck className="text-cyan-400" size={28} />
                        <h1 className="text-2xl font-semibold">
                            Biometric enrollment
                        </h1>
                    </div>

                    <p className="text-sm text-slate-400">
                        Capture real camera and voice samples for this account. This
                        MVP stores hashed sample data and prepares the system for
                        future face and speaker embedding models.
                    </p>
                </div>

                <div className="mb-6 rounded-xl border border-slate-800 bg-slate-950 p-4">
                    <p className="text-sm text-slate-400">Selected MFA method</p>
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
                            <h2 className="font-medium">Face sample</h2>
                        </div>

                        <video
                            ref={videoRef}
                            autoPlay
                            muted
                            playsInline
                            className="mb-4 h-48 w-full rounded-lg bg-black object-cover"
                        />

                        <div className="flex flex-wrap gap-3">
                            <button
                                type="button"
                                onClick={startCamera}
                                className="rounded-lg bg-slate-800 px-4 py-2 text-sm hover:bg-slate-700"
                            >
                                Start camera
                            </button>

                            <button
                                type="button"
                                onClick={captureFaceSample}
                                disabled={!cameraStarted}
                                className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Capture face
                            </button>
                        </div>

                        {faceSample && (
                            <p className="mt-3 text-sm text-emerald-400">
                                Face sample captured from camera.
                            </p>
                        )}
                    </div>

                    {requiresVoice && (
                        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                            <div className="mb-4 flex items-center gap-2">
                                <Mic className="text-cyan-400" size={20} />
                                <h2 className="font-medium">Voice sample</h2>
                            </div>

                            <p className="mb-4 text-sm text-slate-400">
                                Record at least two seconds of voice audio.
                            </p>

                            <div className="flex flex-wrap gap-3">
                                <button
                                    type="button"
                                    onClick={startVoiceRecording}
                                    disabled={isRecordingVoice}
                                    className="rounded-lg bg-slate-800 px-4 py-2 text-sm hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Start recording
                                </button>

                                <button
                                    type="button"
                                    onClick={stopVoiceRecording}
                                    disabled={!isRecordingVoice}
                                    className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Stop recording
                                </button>
                            </div>

                            {voiceSample && (
                                <p className="mt-3 text-sm text-emerald-400">
                                    Voice sample captured from microphone.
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
                    onClick={handleEnroll}
                    disabled={isSubmitting || !faceSample || (requiresVoice && !voiceSample)}
                    className="mt-8 w-full rounded-xl bg-cyan-500 px-4 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isSubmitting ? "Saving enrollment..." : "Complete enrollment"}
                </button>
            </div>
        </div>
    );
}
"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Webcam from "react-webcam";
import DashboardLayout from "../../components/layout/DashboardLayout";
import {
  ScanFace,
  Camera,
  CameraOff,
  RefreshCw,
  ShieldCheck,
  Clock,
  UserCheck,
  Users,
  CheckCircle2,
  AlertCircle,
  UserPlus,
} from "lucide-react";

export default function FaceRecognitionPage() {
  const webcamRef = useRef<Webcam>(null);

  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [verified, setVerified] = useState(false);

  const captureFace = () => {
    const image = webcamRef.current?.getScreenshot();

    if (image) {
      setCapturedImage(image);
      setMessage("Face captured successfully. Ready for verification.");
      setVerified(false);
    } else {
      setMessage("Unable to capture image. Please check your camera.");
    }
  };

  const resetScanner = () => {
    setCapturedImage(null);
    setMessage("");
    setVerified(false);
  };

  const verifyFace = async () => {
    if (!capturedImage) return;

    setLoading(true);
    setMessage("Face verification backend is not connected yet.");

    // Python face recognition API will be connected here.

    setLoading(false);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Face Recognition
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Smart AI-powered employee attendance verification.
            </p>
          </div>
          <Link
            href="/attendance-management/face-recognition/register"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <UserPlus size={18} />
            Register Employee
          </Link>

          <div className="flex items-center gap-2 rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            Camera Scanner
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Total Employees",
              value: "50",
              icon: Users,
              color: "text-blue-600",
              bg: "bg-blue-50",
            },
            {
              title: "Present Today",
              value: "38",
              icon: UserCheck,
              color: "text-green-600",
              bg: "bg-green-50",
            },
            {
              title: "Pending Check-in",
              value: "12",
              icon: Clock,
              color: "text-orange-600",
              bg: "bg-orange-50",
            },
            {
              title: "Verification System",
              value: "Pending",
              icon: ShieldCheck,
              color: "text-purple-600",
              bg: "bg-purple-50",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">{item.title}</p>
                  <div className={`rounded-xl p-3 ${item.bg}`}>
                    <Icon className={item.color} size={21} />
                  </div>
                </div>

                <h2 className="mt-4 text-2xl font-bold text-slate-800">
                  {item.value}
                </h2>
              </div>
            );
          })}
        </div>

        {/* Main Content */}
        <div className="grid gap-6 xl:grid-cols-3">
          {/* Face Scanner */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 xl:col-span-2">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Employee Face Scanner
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Place your face inside the scanning area.
                </p>
              </div>

              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <ScanFace size={24} />
              </div>
            </div>

            {/* Camera */}
            <div className="relative mx-auto aspect-video w-full max-w-2xl overflow-hidden rounded-2xl bg-slate-950">
              {cameraEnabled && !capturedImage ? (
                <Webcam
                  ref={webcamRef}
                  audio={false}
                  mirrored
                  screenshotFormat="image/jpeg"
                  videoConstraints={{
                    facingMode: "user",
                    width: 1280,
                    height: 720,
                  }}
                  className="h-full w-full object-cover"
                  onUserMediaError={() => {
                    setMessage(
                      "Camera permission denied or camera unavailable.",
                    );
                  }}
                />
              ) : capturedImage ? (
                <img
                  src={capturedImage}
                  alt="Captured employee face"
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center text-white">
                  <CameraOff size={45} />
                  <p className="mt-3 text-sm">Camera is turned off</p>
                </div>
              )}

              {/* Face Frame */}
              {!capturedImage && cameraEnabled && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="relative h-56 w-44 rounded-[45%] border-2 border-dashed border-blue-400 shadow-[0_0_25px_rgba(59,130,246,0.4)] sm:h-64 sm:w-52">
                    <span className="absolute -left-1 -top-1 h-5 w-5 rounded-tl-lg border-l-4 border-t-4 border-blue-400" />
                    <span className="absolute -right-1 -top-1 h-5 w-5 rounded-tr-lg border-r-4 border-t-4 border-blue-400" />
                    <span className="absolute -bottom-1 -left-1 h-5 w-5 rounded-bl-lg border-b-4 border-l-4 border-blue-400" />
                    <span className="absolute -bottom-1 -right-1 h-5 w-5 rounded-br-lg border-b-4 border-r-4 border-blue-400" />
                  </div>
                </div>
              )}

              <div className="absolute bottom-3 left-3 rounded-lg bg-black/60 px-3 py-2 text-xs text-white">
                {capturedImage ? "Image Captured" : "Position your face"}
              </div>
            </div>

            {/* Message */}
            {message && (
              <div className="mt-4 flex items-start gap-2 rounded-xl bg-blue-50 p-3 text-sm text-blue-700">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                {message}
              </div>
            )}

            {/* Buttons */}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {!capturedImage ? (
                <>
                  <button
                    onClick={() => setCameraEnabled(!cameraEnabled)}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Camera size={18} />
                    {cameraEnabled ? "Turn Off Camera" : "Turn On Camera"}
                  </button>

                  <button
                    onClick={captureFace}
                    disabled={!cameraEnabled}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    <ScanFace size={18} />
                    Capture Face
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={resetScanner}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <RefreshCw size={18} />
                    Retake
                  </button>

                  <button
                    onClick={verifyFace}
                    disabled={loading}
                    className="flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                  >
                    <ShieldCheck size={18} />
                    {loading ? "Verifying..." : "Verify Face"}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Instructions */}
          <div className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-bold text-slate-800">
                Scanning Instructions
              </h2>

              <div className="mt-5 space-y-5">
                {[
                  "Allow camera permission.",
                  "Keep your face clearly visible.",
                  "Look directly into the camera.",
                  "Avoid dark lighting.",
                  "Capture your face for verification.",
                ].map((step, index) => (
                  <div key={step} className="flex items-start gap-3">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-600">
                      {index + 1}
                    </div>
                    <p className="pt-1 text-sm text-slate-600">{step}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-green-100 bg-green-50 p-6">
              <div className="flex items-center gap-3 text-green-700">
                <ShieldCheck size={24} />
                <h3 className="font-bold">Secure Verification</h3>
              </div>

              <p className="mt-3 text-sm leading-6 text-green-800">
                Employee biometric information should be processed securely with
                employee consent and appropriate access controls.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="text-blue-600" size={22} />
                <h3 className="font-bold text-slate-800">Attendance Status</h3>
              </div>

              <p className="mt-3 text-sm text-slate-500">
                {verified
                  ? "Verification completed."
                  : "Waiting for face verification."}
              </p>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400">
          AI Attend • Face Recognition Attendance System
        </p>
      </div>
    </DashboardLayout>
  );
}

"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Webcam from "react-webcam";
import DashboardLayout from "../../../components/layout/DashboardLayout";

import {
  ArrowLeft,
  Camera,
  ScanFace,
  RefreshCw,
  UserPlus,
  ShieldCheck,
} from "lucide-react";

export default function RegisterEmployeeFace() {
  const webcamRef = useRef<Webcam>(null);

  const [employeeId, setEmployeeId] = useState("");
  const [employeeName, setEmployeeName] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState("");

  const captureFace = () => {
    const captured = webcamRef.current?.getScreenshot();

    if (captured) {
      setImage(captured);
      setMessage("Face captured. Review the image before registration.");
    } else {
      setMessage("Unable to capture face. Please check your camera.");
    }
  };

  const resetCapture = () => {
    setImage(null);
    setMessage("");
  };

  const registerFace = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!consent) {
      setMessage("Please obtain employee consent before registration.");
      return;
    }

    if (!image) {
      setMessage("Please capture the employee face first.");
      return;
    }

    // Next step: Send employee details and image
    // securely to the Python face enrollment API.

    setMessage(
      "Demo completed. Python face enrollment API is not connected yet.",
    );
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header */}
        <div>
          <Link
            href="/recognition"
            className="mb-3 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Back to Face Recognition
          </Link>

          <h1 className="text-2xl font-bold text-slate-800">
            Employee Face Registration
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Register an employee's face for automatic attendance identification.
          </p>
        </div>

        <form onSubmit={registerFace} className="grid gap-6 lg:grid-cols-5">
          {/* Employee Details */}
          <div className="space-y-5 lg:col-span-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <UserPlus size={22} />
                </div>
                <div>
                  <h2 className="font-bold text-slate-800">Employee Details</h2>
                  <p className="text-xs text-slate-500">
                    Enter employee information
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Employee ID *
                  </label>
                  <input
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value)}
                    placeholder="Example: EMP001"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Employee Name *
                  </label>
                  <input
                    value={employeeName}
                    onChange={(e) => setEmployeeName(e.target.value)}
                    placeholder="Enter employee name"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
              <div className="flex items-center gap-2 text-blue-700">
                <ShieldCheck size={22} />
                <h3 className="font-bold">Biometric Privacy</h3>
              </div>

              <p className="mt-3 text-sm leading-6 text-blue-800">
                Obtain informed employee consent. Protect face data using access
                controls and encryption. Store biometric templates securely
                rather than keeping unnecessary raw face images.
              </p>
            </section>
          </div>

          {/* Face Capture */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:col-span-3">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                <ScanFace size={23} />
              </div>
              <div>
                <h2 className="font-bold text-slate-800">Face Capture</h2>
                <p className="text-xs text-slate-500">
                  Capture a clear image of the employee
                </p>
              </div>
            </div>

            <div className="relative mx-auto aspect-video w-full overflow-hidden rounded-2xl bg-slate-950">
              {image ? (
                <img
                  src={image}
                  alt="Captured employee face"
                  className="h-full w-full object-contain"
                />
              ) : (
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
                />
              )}

              {!image && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="h-56 w-44 rounded-[45%] border-2 border-dashed border-blue-400 sm:h-64 sm:w-52" />
                </div>
              )}
            </div>

            {message && (
              <p className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-700">
                {message}
              </p>
            )}

            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {!image ? (
                <button
                  type="button"
                  onClick={captureFace}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <Camera size={18} />
                  Capture Face
                </button>
              ) : (
                <button
                  type="button"
                  onClick={resetCapture}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RefreshCw size={18} />
                  Retake Photo
                </button>
              )}
            </div>

            <div className="mt-6 rounded-xl border border-slate-200 p-4">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-blue-600"
                />
                <span className="text-sm leading-6 text-slate-600">
                  I confirm that the employee has been informed about biometric
                  face registration and has provided consent for this attendance
                  system.
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={!employeeId || !employeeName || !image || !consent}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-4 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <ShieldCheck size={19} />
              Register Employee Face
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

"use client";

import { useEffect, useState } from "react";

export default function TodayDate() {
  const [date, setDate] = useState("");

  useEffect(() => {
    setDate(new Date().toLocaleDateString("en-IN"));
  }, []);

  return (
    <div className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
      Today: {date || "Loading..."}
    </div>
  );
}

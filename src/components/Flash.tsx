"use client";

import { useEffect, useState } from "react";

type FlashProps = {
  message: string;
  type?: "success" | "error";
};

export default function Flash({ message, type = "success" }: FlashProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  if (!visible || !message) return null;

  const colors =
    type === "success"
      ? "bg-emerald-100 border-emerald-400 text-emerald-800"
      : "bg-red-100 border-red-400 text-red-800";

  return (
    <div className={`border px-4 py-3 rounded-lg mb-4 flex justify-between items-center ${colors}`}>
      <span>{message}</span>
      <button onClick={() => setVisible(false)} className="ml-4 font-bold text-lg leading-none">
        &times;
      </button>
    </div>
  );
}

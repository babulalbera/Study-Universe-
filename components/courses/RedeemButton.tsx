"use client";
import { useFormStatus } from "react-dom";

export default function RedeemButton() {
  const { pending, data } = useFormStatus();
  const mine = pending && !data?.get("provider");
  return (
    <button type="submit" className="ph-vverify" disabled={pending}>
      {mine ? "⏳ Check ho raha hai..." : "🔓 Verify & Unlock"}
    </button>
  );
}

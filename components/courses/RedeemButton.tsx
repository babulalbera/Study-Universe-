"use client";
import { useFormStatus } from "react-dom";

export default function RedeemButton() {
  const { pending } = useFormStatus();
  return <button type="submit" className="ph-go" disabled={pending} style={{ padding: "12px 20px" }}>{pending ? "Check ho raha hai..." : "Unlock karo"}</button>;
}

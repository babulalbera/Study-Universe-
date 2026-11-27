"use client";
import { useFormStatus } from "react-dom";

export default function GenerateButton({ providerId, label }: { providerId: string; label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" name="provider" value={providerId} className="ph-unlock" disabled={pending}>
      {pending ? "⏳ Link ban raha hai..." : label}
    </button>
  );
}

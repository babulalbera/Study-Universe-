"use client";
import { useFormStatus } from "react-dom";
import { startUnlock } from "@/features/unlock/actions";

// "Get Key": isi form me hai, par apna alag action chalata hai (key box khaali ho tab bhi chalta hai)
export default function GenerateButton({ providerId, label, primary }: { providerId: string; label: string; primary?: boolean }) {
  const { pending, data } = useFormStatus();
  const mine = pending && data?.get("provider") === providerId;
  return (
    <button type="submit" name="provider" value={providerId} formAction={startUnlock} formNoValidate className={primary ? "ph-vverify" : "ph-vget"} disabled={pending}>
      {mine ? "⏳ Link ban raha hai..." : label}
    </button>
  );
}

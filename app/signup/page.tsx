import { redirect } from "next/navigation";

// Signup ki ab zaroorat nahi: har visitor ko apne aap Guest account milta hai.
export default function SignupPage() {
  redirect("/");
}

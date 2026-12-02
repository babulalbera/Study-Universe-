import { redirect } from "next/navigation";

// Ab Email/Password login nahi hai (sirf Google), isliye Password bhoolne ka option bhi nahi.
export default function ForgotPasswordPage() {
  redirect("/login");
}

import { redirect } from "next/navigation";

// Signup alag se nahi hai: Google se Continue karne par naya account apne aap ban jata hai.
export default function SignupPage() {
  redirect("/login");
}

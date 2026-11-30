import { redirect } from "next/navigation";

/** Old "My sign-in" address. It now lives inside Settings. */
export default function OldAccountPage() {
  redirect("/learn/settings");
}

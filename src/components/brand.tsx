import { GraduationCap } from "lucide-react";

// The app's name with its mark. "dark" is for use on the deep green background.
export function Brand({ dark = false }: { dark?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-marigold-400 text-register">
        <GraduationCap className="size-5" aria-hidden />
      </span>
      <span className={`text-sm leading-tight font-semibold ${dark ? "text-white" : "text-ink"}`}>
        Student Management
        <br />
        System
      </span>
    </span>
  );
}

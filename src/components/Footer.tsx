import { profile } from "@/content/profile";

export function Footer() {
  return (
    <footer className="px-5 py-10 text-center text-[0.85rem] text-muted sm:px-7">
      <span className="font-mono text-cyan">{"// end of transmission —"}</span> built by{" "}
      {profile.handle}
    </footer>
  );
}

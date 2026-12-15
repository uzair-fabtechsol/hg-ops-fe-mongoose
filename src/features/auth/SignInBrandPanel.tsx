import { Star } from "lucide-react";

import AppLogo from "@/components/layout/AppLogo";
import { BRAND_FEATURES } from "@/constants/auth";

// CMP CMP CMP
const SignInBrandPanel = () => {
  // VARS

  // FUNCTIONS

  // JSX JSX JSX
  return (
    <section className="hidden flex-col gap-7 bg-[radial-gradient(1200px_600px_at_20%_0%,var(--primary-dark),transparent_60%),linear-gradient(160deg,var(--brand-surface-from),var(--brand-surface-to))] p-14 text-foreground lg:flex">
      <div className="flex items-center gap-3.5">
        <AppLogo className="size-13 rounded-md" />
        <div>
          <b className="text-xl">HG-OPS</b>
          <br />
          <span className="text-muted-foreground">
            Job &amp; field operations
          </span>
        </div>
      </div>

      <span className="inline-flex items-center gap-2 self-start rounded-full border border-foreground/50 px-3.5 py-1.5 text-sm font-semibold text-muted-foreground">
        <Star className="size-4" />
        Built for roofing &amp; scaffolding teams
      </span>

      <h1 className="text-5xl font-bold leading-[1.05] tracking-tight">
        Run both companies from one{" "}
        <span className="text-muted-foreground">clear place.</span>
      </h1>
      <p className="max-w-lg text-lg text-foreground/90">
        Houston Group Roofing and HG Scaffolding Ltd. One platform for planning,
        safety, billing and the tablet day.
      </p>

      <ul className="flex flex-col gap-4">
        {BRAND_FEATURES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-start gap-3.5">
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-foreground/10">
              <Icon className="size-5" />
            </div>
            <div>
              <b className="block">{title}</b>
              <span className="text-sm text-muted-foreground">{text}</span>
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-auto text-sm text-muted-foreground">
        &copy; 2026 FabTechSol
      </p>
    </section>
  );
};

export default SignInBrandPanel;

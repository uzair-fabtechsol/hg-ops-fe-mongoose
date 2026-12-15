// IMPORTS
import { useState } from "react";

import { ROLES } from "@/constants/auth";
import { cn } from "@/lib/utils";

import SignInForm from "./SignInForm";

// CMP
const SignInFormPanel = () => {
  // VARS
  const [roleKey, setRoleKey] = useState(ROLES[0].key);
  const role = ROLES.find((r) => r.key === roleKey) ?? ROLES[0];

  // FUNCTIONS

  // JSX
  return (
    <section className="flex flex-col justify-center bg-card px-6 py-10 sm:px-[7vw]">
      <h2 className="text-4xl font-bold tracking-tight">Welcome back</h2>
      <p className="mb-7 mt-1.5 text-base text-muted-foreground">
        Sign in to your HG-Ops workspace.
      </p>

      <div className="mb-2.5 text-xs font-bold uppercase tracking-widest text-muted-foreground">
        Sign in as
      </div>
      <div className="mb-6 grid max-w-xl grid-cols-3 gap-2.5 sm:grid-cols-5">
        {ROLES.map(({ key, shortName, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setRoleKey(key)}
            aria-pressed={key === roleKey}
            className={cn(
              "flex flex-col items-center gap-1.5 rounded-lg border bg-card px-1.5 py-3 text-center text-xs font-semibold leading-tight text-muted-foreground shadow-sm hover:border-foreground/30",
              key === roleKey &&
                "border-primary-light text-primary-light shadow-[inset_0_-3px_0_var(--color-primary)]",
            )}
          >
            <Icon className="size-5" />
            {shortName}
          </button>
        ))}
      </div>

      {/* Remount the form when the role changes so each role starts with a clean form. */}
      <SignInForm key={role.key} role={role} />

      <p className="mt-6 max-w-xl text-sm text-muted-foreground">
        <b className="text-foreground">{role.title}.</b> {role.description}
      </p>

      <p className="mt-6 text-sm text-muted-foreground">
        Secured with HTTPS and role-based access.
      </p>
    </section>
  );
};

export default SignInFormPanel;

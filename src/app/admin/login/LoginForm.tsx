"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { login, type ActionState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(login, {});
  return (
    <form action={action} className="mt-10 space-y-6">
      <label className="block">
        <span className="text-[10px] tracking-[0.3em] text-mute uppercase">Email</span>
        <input name="email" type="email" autoComplete="username" required className="adm-input mt-2" />
      </label>
      <label className="block">
        <span className="text-[10px] tracking-[0.3em] text-mute uppercase">Password</span>
        <input name="password" type="password" autoComplete="current-password" required className="adm-input mt-2" />
      </label>
      {state.error && <p role="alert" className="text-sm text-crimson">{state.error}</p>}
      <button type="submit" disabled={pending} className="adm-btn w-full">
        {pending ? <Loader2 className="size-4 animate-spin" /> : "Sign in"}
      </button>
    </form>
  );
}

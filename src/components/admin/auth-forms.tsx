"use client";

import { useActionState, type ReactNode } from "react";

import { login, setPasswordFromLink, type FormState } from "@/app/[lang]/(staff)/admin/actions";
import { ctaClassName } from "@/components/ui/cta-class";
import { fieldClasses, labelClasses } from "@/components/ui/styles";
import type { Dictionary } from "@/lib/i18n/en";

function Field({ name, label, type, autoComplete }: { name: string; label: string; type: string; autoComplete: string }) {
  return (
    <div>
      <label htmlFor={name} className={labelClasses}>{label}</label>
      <input id={name} name={name} type={type} autoComplete={autoComplete} required className={fieldClasses} />
    </div>
  );
}

type Text = Dictionary["admin"]["form"];

function Form({ action, pending, state, submit, wait, children }: {
  action: (form: FormData) => void; pending: boolean; state: FormState; submit: string; wait: string; children: ReactNode;
}) {
  return (
    <form action={action} className="grid max-w-md gap-7">
      {children}
      <button type="submit" disabled={pending}
        className={`disabled:cursor-wait disabled:opacity-70 ${ctaClassName("primary")}`}>
        {pending ? wait : submit}
      </button>
      <p role="alert" className="text-sm leading-6 text-ivory-muted">{state?.error}</p>
    </form>
  );
}

export function LoginForm({ text }: { text: Text }) {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <Form action={action} pending={pending} state={state} submit={text.signIn} wait={text.wait}>
      <Field name="email" label={text.email} type="email" autoComplete="username" />
      <Field name="password" label={text.password} type="password" autoComplete="current-password" />
    </Form>
  );
}

export function SetPasswordForm({ type, tokenHash, text }: { type: string; tokenHash: string; text: Text }) {
  const [state, action, pending] = useActionState(setPasswordFromLink, undefined);
  return (
    <Form action={action} pending={pending} state={state} submit={text.savePassword} wait={text.wait}>
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="token_hash" value={tokenHash} />
      <Field name="password" label={text.newPassword} type="password" autoComplete="new-password" />
      <Field name="confirm" label={text.repeatPassword} type="password" autoComplete="new-password" />
    </Form>
  );
}

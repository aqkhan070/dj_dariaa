import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-5">
      <div className="w-full max-w-sm">
        <p className="text-[10px] tracking-[0.35em] text-crimson uppercase">DJ Darya · Admin</p>
        <h1 className="mt-3 font-display text-6xl leading-none">Sign in</h1>
        <LoginForm />
      </div>
    </main>
  );
}

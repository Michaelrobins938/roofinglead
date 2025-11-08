"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@forsythe.local");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    // Handle demo login with actual authentication
    if (password === "demo123" || password === "admin123") {
      const demoEmail = password === "admin123" ? "admin@forsythe.local" : "demo@forsythe.local";
      const res = await signIn("credentials", {
        email: demoEmail,
        password: password,
        redirect: false,
      });
      setLoading(false);
      if (res?.ok) router.push("/dashboard");
      else setError("Demo authentication failed");
      return;
    }
    
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.ok) router.push("/dashboard");
    else setError("Invalid credentials");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 damask">
      <form onSubmit={onSubmit} className="w-full max-w-sm card p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full grid place-items-center border" style={{ borderColor: "var(--gold)" }}>
            <span className="font-display text-xl">F</span>
          </div>
          <div>
            <h1 className="font-display text-xl tracking-wide">Forsythe</h1>
            <div className="text-xs text-text-muted">Employee Workstation</div>
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-sm text-text-muted">Email</label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="space-y-2">
          <label className="text-sm text-text-muted">Password</label>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        <Button type="submit" disabled={loading} variant="primary" className="w-full">
          {loading ? "Signing in..." : "Sign in"}
        </Button>
        <Button 
          type="button" 
          variant="outline" 
          className="w-full"
          onClick={async () => {
            setLoading(true);
            setError(null);
            const res = await signIn("credentials", {
              email: "demo@forsythe.local",
              password: "demo123",
              redirect: false,
            });
            setLoading(false);
            if (res?.ok) router.push("/dashboard");
            else setError("Demo authentication failed");
          }}
        >
          {loading ? "Signing in..." : "Demo Login (Authenticated)"}
        </Button>
      </form>
    </div>
  );
}

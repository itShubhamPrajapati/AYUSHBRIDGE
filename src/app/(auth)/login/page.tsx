"use client";

import * as React from "react";
import Link from "next/link";
import { LogIn, AlertCircle, CheckCircle2, Eye, EyeOff, Sparkles, User, Briefcase, GraduationCap, Building, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { signInAction } from "@/lib/auth/actions";

export default function LoginPage() {
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData();
    formData.set("email", email);
    formData.set("password", password);

    try {
      const res = await signInAction(formData);
      if (!res.success) {
        setError(res.error || "Failed to sign in. Please verify your credentials.");
      } else {
        setSuccess(true);
        window.location.href = "/dashboard";
      }
    } catch {
      setError("An unexpected network error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleQuickFill(demoEmail: string, demoPass: string) {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider mb-1">
          Institutional Access
        </div>
        <h2 className="text-xl font-bold tracking-tight text-[#18211E] font-serif">
          Sign In to SkillBridge
        </h2>
        <p className="mt-1 text-xs text-stone-500 leading-relaxed">
          Enter your institutional credentials to access your role-based skill intelligence workspace.
        </p>
      </div>

      {error && (
        <Alert variant="destructive" className="py-2.5">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-xs">{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert variant="success" className="py-2.5">
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription className="text-xs">Authentication verified. Redirecting to workspace...</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-xs font-semibold text-stone-700">
            Institutional Email Address
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. aarav.sharma@aiia.gov.in"
            disabled={loading}
            className="rounded-xl border-stone-200 text-xs py-2 focus-visible:ring-emerald-700"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-xs font-semibold text-stone-700">
              Password
            </Label>
            <span className="text-[11px] text-stone-400 hover:text-emerald-700 cursor-pointer">
              Forgot password?
            </span>
          </div>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              disabled={loading}
              className="rounded-xl border-stone-200 text-xs py-2 pr-10 focus-visible:ring-emerald-700"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          className="w-full gap-2 bg-[#0E382B] hover:bg-[#184F3E] text-white font-bold text-xs py-2.5 rounded-xl shadow-sm transition-all"
          disabled={loading}
        >
          <LogIn className="h-4 w-4" />
          {loading ? "Authenticating Session..." : "Sign In to Workspace"}
        </Button>
      </form>

      {/* Evaluator Persona Quick-Fill */}
      <div className="rounded-xl border border-stone-200/80 bg-[#FAF7F0]/80 p-3.5 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0E382B]">
            <Sparkles className="h-3.5 w-3.5 text-[#C59B3F]" />
            <span>Judge & Evaluator Quick Sign-In</span>
          </div>
          <span className="text-[10px] text-stone-400">SIH 26044 Demo</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 pt-1">
          <button
            type="button"
            onClick={() => handleQuickFill("student@ayush.gov.in", "student123")}
            className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-left text-[11px] text-stone-700 font-medium transition-colors"
          >
            <User className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            <span>Student</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickFill("industry@ayush.gov.in", "industry123")}
            className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-left text-[11px] text-stone-700 font-medium transition-colors"
          >
            <Briefcase className="h-3.5 w-3.5 text-blue-600 shrink-0" />
            <span>Industry</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickFill("faculty@ayush.gov.in", "faculty123")}
            className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-left text-[11px] text-stone-700 font-medium transition-colors"
          >
            <GraduationCap className="h-3.5 w-3.5 text-purple-600 shrink-0" />
            <span>Faculty</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickFill("institution@ayush.gov.in", "institution123")}
            className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-left text-[11px] text-stone-700 font-medium transition-colors"
          >
            <Building className="h-3.5 w-3.5 text-amber-600 shrink-0" />
            <span>Institution</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickFill("admin@ayush.gov.in", "admin123")}
            className="col-span-2 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-left text-[11px] text-stone-700 font-medium transition-colors"
          >
            <Shield className="h-3.5 w-3.5 text-red-600 shrink-0" />
            <span>Ministry / Admin Policymaker</span>
          </button>
        </div>
      </div>

      <div className="text-center text-xs text-stone-500">
        Don&apos;t have an institutional account?{" "}
        <Link href="/signup" className="font-semibold text-[#0E382B] hover:underline">
          Register Persona
        </Link>
      </div>
    </div>
  );
}

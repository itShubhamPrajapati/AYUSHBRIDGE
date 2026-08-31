"use client";

import * as React from "react";
import Link from "next/link";
import { UserPlus, AlertCircle, CheckCircle2, UserCircle, Briefcase, GraduationCap, Building } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { signUpAction } from "@/lib/auth/actions";

export default function SignupPage() {
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);
  const [selectedRole, setSelectedRole] = React.useState<string>("student");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    formData.set("role", selectedRole);

    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please re-enter your password.");
      setLoading(false);
      return;
    }

    try {
      const res = await signUpAction(formData);
      if (!res.success) {
        setError(res.error || "Failed to create account. Please check your information.");
      } else {
        setSuccess(true);
        setTimeout(() => {
          window.location.href = "/onboarding";
        }, 800);
      }
    } catch {
      setError("An unexpected network error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider mb-1">
          Persona Registration
        </div>
        <h2 className="text-xl font-bold tracking-tight text-[#18211E] font-serif">
          Create Your Account
        </h2>
        <p className="mt-1 text-xs text-stone-500 leading-relaxed">
          Join the Academia–Industry Skill Intelligence Platform for AYUSH education.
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
          <AlertDescription className="text-xs">Account created successfully! Proceeding to onboarding...</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Role Selector */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold text-stone-700">
            Select Your Persona / Role
          </Label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSelectedRole("student")}
              className={`flex items-center gap-2 p-2.5 rounded-xl border text-left text-xs transition-all ${
                selectedRole === "student"
                  ? "border-[#0E382B] bg-[#0E382B]/10 text-[#0E382B] font-bold ring-2 ring-[#0E382B]/20"
                  : "border-stone-200 text-stone-700 hover:bg-stone-50"
              }`}
            >
              <UserCircle className="h-4 w-4 text-emerald-600 shrink-0" />
              <div>
                <div className="font-semibold">Student</div>
                <div className="text-[10px] text-stone-400 font-normal">Candidate / Scholar</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedRole("industry")}
              className={`flex items-center gap-2 p-2.5 rounded-xl border text-left text-xs transition-all ${
                selectedRole === "industry"
                  ? "border-blue-700 bg-blue-50 text-blue-900 font-bold ring-2 ring-blue-600/20"
                  : "border-stone-200 text-stone-700 hover:bg-stone-50"
              }`}
            >
              <Briefcase className="h-4 w-4 text-blue-600 shrink-0" />
              <div>
                <div className="font-semibold">Industry</div>
                <div className="text-[10px] text-stone-400 font-normal">Recruiter / Employer</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedRole("faculty")}
              className={`flex items-center gap-2 p-2.5 rounded-xl border text-left text-xs transition-all ${
                selectedRole === "faculty"
                  ? "border-purple-700 bg-purple-50 text-purple-900 font-bold ring-2 ring-purple-600/20"
                  : "border-stone-200 text-stone-700 hover:bg-stone-50"
              }`}
            >
              <GraduationCap className="h-4 w-4 text-purple-600 shrink-0" />
              <div>
                <div className="font-semibold">Faculty</div>
                <div className="text-[10px] text-stone-400 font-normal">Academic Mentor</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedRole("institution")}
              className={`flex items-center gap-2 p-2.5 rounded-xl border text-left text-xs transition-all ${
                selectedRole === "institution"
                  ? "border-amber-700 bg-amber-50 text-amber-900 font-bold ring-2 ring-amber-600/20"
                  : "border-stone-200 text-stone-700 hover:bg-stone-50"
              }`}
            >
              <Building className="h-4 w-4 text-amber-600 shrink-0" />
              <div>
                <div className="font-semibold">Institution</div>
                <div className="text-[10px] text-stone-400 font-normal">Placement / Dean</div>
              </div>
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="fullName" className="text-xs font-semibold text-stone-700">
            Full Name
          </Label>
          <Input
            id="fullName"
            name="fullName"
            type="text"
            required
            placeholder="e.g. Dr. Aryan Varma"
            disabled={loading}
            className="rounded-xl border-stone-200 text-xs py-2"
          />
        </div>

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
            placeholder="name@institute.edu.in"
            disabled={loading}
            className="rounded-xl border-stone-200 text-xs py-2"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-xs font-semibold text-stone-700">
              Password (min 8 chars)
            </Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              placeholder="••••••••"
              disabled={loading}
              className="rounded-xl border-stone-200 text-xs py-2"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword" className="text-xs font-semibold text-stone-700">
              Confirm Password
            </Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              placeholder="••••••••"
              disabled={loading}
              className="rounded-xl border-stone-200 text-xs py-2"
            />
          </div>
        </div>

        <Button
          type="submit"
          className="w-full gap-2 bg-[#0E382B] hover:bg-[#184F3E] text-white font-bold text-xs py-2.5 rounded-xl shadow-sm transition-all mt-2"
          disabled={loading}
        >
          <UserPlus className="h-4 w-4" />
          {loading ? "Registering Persona..." : "Complete Registration"}
        </Button>
      </form>

      <div className="text-center text-xs text-stone-500">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-[#0E382B] hover:underline">
          Sign in
        </Link>
      </div>
    </div>
  );
}

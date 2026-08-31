"use client";

import * as React from "react";
import { CheckCircle2, AlertCircle, Building2, User, Phone, FileText, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { completeOnboardingAction } from "@/lib/auth/actions";
import type { Profile } from "@/types/domain";

interface OnboardingFormProps {
  profile: Profile | null;
}

export function OnboardingForm({ profile }: OnboardingFormProps) {
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    try {
      const res = await completeOnboardingAction(formData);
      if (!res.success) {
        setError(res.error || "Failed to save onboarding details.");
      } else {
        setSuccess(true);
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 800);
      }
    } catch {
      setError("An unexpected network error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl py-12 px-4 sm:px-6 lg:px-8">
      <Card className="border-t-4 border-t-emerald-600 shadow-xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
            <Building2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <CardTitle className="text-2xl">Complete Your SkillBridge Profile</CardTitle>
          <CardDescription>
            Configure your institutional affiliation and personal profile to initialize your account.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs">{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert variant="success" className="mb-6">
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription className="text-xs">Profile setup completed! Loading your dashboard...</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="fullName" className="flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-slate-400" />
                <span>Full Name</span>
              </Label>
              <Input
                id="fullName"
                name="fullName"
                required
                defaultValue={profile?.full_name || ""}
                placeholder="Dr. / Scholar Name"
                disabled={loading}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="phone" className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  <span>Contact Phone (Optional)</span>
                </Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  defaultValue={profile?.phone || ""}
                  placeholder="+91 98765 43210"
                  disabled={loading}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="institutionId">Associated Institution</Label>
                <Select
                  id="institutionId"
                  name="institutionId"
                  defaultValue={profile?.institution_id || "44444444-0000-0000-0000-000000000001"}
                  disabled={loading}
                >
                  <option value="44444444-0000-0000-0000-000000000001">All India Institute of Ayurveda (AIIA)</option>
                  <option value="44444444-0000-0000-0000-000000000002">National Institute of Ayurveda (NIA Jaipur)</option>
                  <option value="44444444-0000-0000-0000-000000000003">Institute of Teaching and Research in Ayurveda (ITRA Jamnagar)</option>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="departmentId">Academic / Clinical Department</Label>
              <Select
                id="departmentId"
                name="departmentId"
                defaultValue={profile?.department_id || "55555555-0000-0000-0000-000000000001"}
                disabled={loading}
              >
                <option value="55555555-0000-0000-0000-000000000001">Kayachikitsa (Internal Medicine)</option>
                <option value="55555555-0000-0000-0000-000000000002">Dravyaguna (Pharmacology & Medicinal Plants)</option>
                <option value="55555555-0000-0000-0000-000000000003">Panchakarma (Detoxification & Rejuvenation)</option>
                <option value="55555555-0000-0000-0000-000000000004">Samhita & Siddhanta (Fundamental Principles)</option>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bio" className="flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-slate-400" />
                <span>Professional Bio & Domain Focus</span>
              </Label>
              <Textarea
                id="bio"
                name="bio"
                rows={3}
                defaultValue={profile?.bio || ""}
                placeholder="Describe your clinical focus, research interests, or industry capabilities..."
                disabled={loading}
              />
            </div>

            <div className="pt-4 flex justify-end gap-3">
              <Button type="submit" className="gap-2 w-full sm:w-auto" disabled={loading}>
                <span>{loading ? "Saving..." : "Save & Enter Portal"}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

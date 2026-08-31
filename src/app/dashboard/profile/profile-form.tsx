"use client";

import * as React from "react";
import { User, Phone, FileText, Lock, CheckCircle2, AlertCircle, Save } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { updateProfileAction } from "@/lib/auth/actions";
import type { Profile } from "@/types/domain";

interface ProfileFormProps {
  profile: Profile;
}

export function ProfileForm({ profile }: ProfileFormProps) {
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);

  const initials = profile.full_name
    ? profile.full_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "SB";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    try {
      const res = await updateProfileAction(formData);
      if (!res.success) {
        setError(res.error || "Failed to update profile details.");
      } else {
        setSuccess(true);
      }
    } catch {
      setError("An unexpected network error occurred while updating profile.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          User Profile & Institutional Affiliation
        </h1>
        <p className="text-xs text-slate-500">
          Manage your contact credentials and professional statement.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-xs">{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert variant="success">
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription className="text-xs">Profile updated successfully!</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Role Identity Card */}
        <Card className="h-fit">
          <CardHeader className="text-center">
            <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 text-2xl font-bold">
              {initials}
            </div>
            <CardTitle className="text-lg">{profile.full_name || "User Profile"}</CardTitle>
            <CardDescription className="text-xs">
              ID: <code className="text-[10px] bg-slate-100 px-1 py-0.5 rounded">{profile.auth_user_id.slice(0, 8)}...</code>
            </CardDescription>
            <div className="mt-3 flex justify-center">
              <Badge variant="default" className="text-xs bg-emerald-700 text-white gap-1 capitalize">
                <Lock className="h-3 w-3" />
                <span>Role: {profile.role} (Read-Only)</span>
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="border-t border-slate-200 pt-4 text-xs space-y-2 text-slate-500">
            <div>
              <span className="font-semibold text-slate-700">Status:</span>{" "}
              {profile.is_active ? "Active" : "Inactive"}
            </div>
            <div>
              <span className="font-semibold text-slate-700">Account Type:</span>{" "}
              <span className="capitalize">{profile.role}</span>
            </div>
            <div className="pt-2 text-[11px] text-slate-400 italic">
              User role is anchored in PostgreSQL database RLS and cannot be altered via client requests.
            </div>
          </CardContent>
        </Card>

        {/* Right Column: Edit Profile Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Edit Account Details</CardTitle>
              <CardDescription className="text-xs">
                Update your contact information and professional bio.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="fullName" className="flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-slate-400" />
                    <span>Full Name</span>
                  </Label>
                  <Input
                    id="fullName"
                    name="fullName"
                    required
                    defaultValue={profile.full_name || ""}
                    placeholder="Your Full Name"
                    disabled={loading}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="phone" className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    <span>Contact Phone</span>
                  </Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    defaultValue={profile.phone || ""}
                    placeholder="+91 98765 43210"
                    disabled={loading}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="bio" className="flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-slate-400" />
                    <span>Bio & Professional Focus</span>
                  </Label>
                  <Textarea
                    id="bio"
                    name="bio"
                    rows={4}
                    defaultValue={profile.bio || ""}
                    placeholder="Describe your academic focus, clinical specialization, or industry capabilities..."
                    disabled={loading}
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <Button type="submit" className="gap-2" disabled={loading}>
                    <Save className="h-4 w-4" />
                    <span>{loading ? "Saving..." : "Save Profile Changes"}</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { Sparkles, Menu, X, ArrowRight, User, BrainCircuit, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <>
      <a href="#main-content" className="sr-skip-link">
        Skip to main content
      </a>
      <header className="sticky top-0 z-40 w-full border-b border-stone-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-3 text-stone-900 transition-opacity hover:opacity-95 focus-visible:rounded-md"
              aria-label="AYUSH SkillBridge Homepage"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0E382B] text-white shadow-sm border border-[#184F3E]">
                <Sparkles className="h-5 w-5 text-[#E6C687]" aria-hidden="true" />
              </div>
              <div className="flex flex-col">
                <span className="text-base font-extrabold tracking-tight text-[#11221A]">
                  AYUSH SkillBridge
                </span>
                <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                  Ministry of AYUSH
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
            <a
              href="#features"
              className="text-xs font-semibold text-stone-600 transition-colors hover:text-[#0E382B]"
            >
              Core Architecture
            </a>
            <a
              href="#pillars"
              className="text-xs font-semibold text-stone-600 transition-colors hover:text-[#0E382B]"
            >
              Academic Pillars
            </a>
            <a
              href="#ecosystem"
              className="text-xs font-semibold text-stone-600 transition-colors hover:text-[#0E382B]"
            >
              Industry Ecosystem
            </a>

            <div className="flex items-center gap-2.5 pl-3 border-l border-stone-200">
              <Link href="/login">
                <Button variant="ghost" size="sm" className="text-xs gap-1.5 font-semibold text-stone-700">
                  <User className="h-3.5 w-3.5" />
                  <span>Sign In</span>
                </Button>
              </Link>
              <Link href="/login">
                <Button size="sm" className="text-xs gap-1.5 bg-[#0E382B] hover:bg-[#184F3E] text-white shadow-xs font-semibold rounded-xl px-4">
                  <span>Enter Portal</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </nav>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden">
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="border-b border-slate-200 bg-white px-4 py-4 md:hidden shadow-md">
            <nav className="flex flex-col space-y-2.5 text-xs font-medium" aria-label="Mobile navigation">
              <a
                href="#features"
                className="flex items-center gap-2 p-2 text-stone-700 hover:bg-stone-50 rounded-lg font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Sparkles className="h-4 w-4 text-[#C59B3F]" />
                <span>Core Architecture</span>
              </a>
              <a
                href="#pillars"
                className="flex items-center gap-2 p-2 text-stone-700 hover:bg-stone-50 rounded-lg font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                <BrainCircuit className="h-4 w-4 text-emerald-700" />
                <span>Academic Pillars</span>
              </a>
              <a
                href="#ecosystem"
                className="flex items-center gap-2 p-2 text-stone-700 hover:bg-stone-50 rounded-lg font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Briefcase className="h-4 w-4 text-amber-700" />
                <span>Industry Ecosystem</span>
              </a>

              <div className="pt-3 border-t border-stone-200 flex flex-col gap-2">
                <Link
                  href="/login"
                  className="w-full"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button variant="outline" size="sm" className="w-full text-xs font-semibold rounded-xl">
                    Sign In
                  </Button>
                </Link>
                <Link
                  href="/login"
                  className="w-full"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button size="sm" className="w-full text-xs bg-[#0E382B] hover:bg-[#184F3E] text-white font-bold rounded-xl shadow-xs">
                    Enter Portal
                  </Button>
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}

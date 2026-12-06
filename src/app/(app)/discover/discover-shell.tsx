"use client";

import React, { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { SlidersHorizontal, X } from "lucide-react";
import {
  getDiscoverProfiles,
  likeProfile,
  type DiscoverProfile,
  type DiscoverFilters,
  type DiscoverPage,
} from "@/actions/discover";
import { Button } from "@/components/ui/button";
import { DiscoverGrid } from "./discover-grid";
import { DiscoverFilters as DiscoverFilterPanel } from "./discover-filters";
import type { Institution } from "@/types/app";
import type { FormState } from "@/types/app";

const initialLikeState: FormState = { success: false, error: "" };

interface Props {
  initialPage: DiscoverPage;
  institutions: Institution[];
  departments: { id: string; name: string }[];
  interests: { id: string; name: string; category: string }[];
  viewerInstitutionId: string;
  viewerGenderPreference: string;
}

export function DiscoverShell({
  initialPage,
  institutions,
  departments,
  interests,
  viewerInstitutionId,
  viewerGenderPreference,
}: Props) {
  const router = useRouter();
  const [profiles, setProfiles] = useState<DiscoverProfile[]>(initialPage.profiles);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMore, setHasMore] = useState(initialPage.hasMore);
  const [filters, setFilters] = useState<DiscoverFilters>({
    scope: "own",
    gender: viewerGenderPreference === "everyone" ? undefined : viewerGenderPreference,
  });
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [loading, startTransition] = useTransition();
  const loadingMore = useRef(false);

  // ── Load more profiles ────────────────────────────────────────────────────
  const loadMore = useCallback(() => {
    if (loadingMore.current || !hasMore) return;
    loadingMore.current = true;
    const nextPage = currentPage + 1;

    startTransition(async () => {
      const result = await getDiscoverProfiles(nextPage, filters);
      // Filter out already-liked from new batch
      const fresh = result.profiles.filter((p) => !likedIds.has(p.id));
      setProfiles((prev) => [...prev, ...fresh]);
      setCurrentPage(nextPage);
      setHasMore(result.hasMore);
      loadingMore.current = false;
    });
  }, [currentPage, filters, hasMore, likedIds]);

  // ── Apply new filters ─────────────────────────────────────────────────────
  const applyFilters = useCallback((newFilters: DiscoverFilters) => {
    setFilters(newFilters);
    setCurrentPage(0);
    setHasMore(true);
    loadingMore.current = false;

    startTransition(async () => {
      const result = await getDiscoverProfiles(0, newFilters);
      setProfiles(result.profiles.filter((p) => !likedIds.has(p.id)));
      setHasMore(result.hasMore);
    });
  }, [likedIds]); // applyFilters doesn't need router

  // ── Like a profile ────────────────────────────────────────────────────────
  const handleLike = useCallback(async (profileId: string) => {
    // Optimistic update
    setLikedIds((prev) => new Set([...prev, profileId]));
    setProfiles((prev) => prev.filter((p) => p.id !== profileId));

    const fd = new FormData();
    fd.set("likedId", profileId);
    const result = await likeProfile(initialLikeState, fd) as FormState & { matched?: boolean };

    if (!result.success) {
      // Rollback
      setLikedIds((prev) => { const s = new Set(prev); s.delete(profileId); return s; });
      toast.error(result.error);
      return;
    }

    if (result.matched) {
      toast.success("🎉 It's a match! Check your matches.", {
        duration: 5000,
        action: { label: "View", onClick: () => router.push("/matches") },
      });
    }
  }, [router]);

  // ── Infinite scroll sentinel ──────────────────────────────────────────────
  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasMore && !loading) loadMore();
      },
      { threshold: 0.1 },
    );
    const el = sentinelRef.current;
    if (el) observer.observe(el);
    return () => { if (el) observer.unobserve(el); };
  }, [hasMore, loading, loadMore]);

  // Count active filters (excluding defaults)
  const activeFilterCount = [
    filters.scope === "nasarawa",
    Boolean(filters.connectionType),
    Boolean(filters.gender),
    Boolean(filters.departmentId),
    Boolean(filters.level),
    Boolean(filters.interestId),
    Boolean(filters.minAge),
    Boolean(filters.maxAge),
  ].filter(Boolean).length;

  return (
    <div className="flex flex-col gap-0">
      {/* ── Header bar ────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Discover
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Find people on your campus
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setFiltersOpen((v) => !v)}
          className="relative"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          Filters
          {activeFilterCount > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--brand)] text-[9px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </Button>
      </div>

      {/* ── Filter panel (slide-down) ──────────────────────────────────── */}
      {filtersOpen && (
        <div className="mb-5 rounded-[var(--radius-2xl)] border border-[var(--border)] bg-[var(--bg-elevated)] p-5 animate-fade-down">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold text-[var(--text-primary)]">
              Filters
            </span>
            <button
              onClick={() => setFiltersOpen(false)}
              className="rounded-[var(--radius-md)] p-1 text-[var(--text-muted)] hover:bg-[var(--bg-card)] transition-colors"
              aria-label="Close filters"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <DiscoverFilterPanel
            current={filters}
            institutions={institutions}
            departments={departments}
            interests={interests}
            _viewerInstitutionId={viewerInstitutionId}
            onApply={(f) => { applyFilters(f); setFiltersOpen(false); }}
            onReset={() => {
              applyFilters({
                scope: "own",
                gender: viewerGenderPreference === "everyone" ? undefined : viewerGenderPreference,
              });
              setFiltersOpen(false);
            }}
          />
        </div>
      )}

      {/* ── Profile grid ────────────────────────────────────────────────── */}
      <DiscoverGrid
        profiles={profiles}
        likedIds={likedIds}
        onLike={handleLike}
        loading={loading && currentPage === 0}
      />

      {/* ── Load-more sentinel ──────────────────────────────────────────── */}
      {hasMore && (
        <div
          ref={sentinelRef}
          className="flex items-center justify-center py-8"
          aria-hidden="true"
        >
          {loading && (
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--brand)]" />
          )}
        </div>
      )}

      {!hasMore && profiles.length > 0 && (
        <p className="py-8 text-center text-sm text-[var(--text-muted)]">
          You&apos;ve seen everyone for now. Check back later or{" "}
          <button
            onClick={() => applyFilters({ scope: "nasarawa" })}
            className="text-[var(--brand)] hover:underline"
          >
            expand to all of Nasarawa
          </button>
          .
        </p>
      )}
    </div>
  );
}

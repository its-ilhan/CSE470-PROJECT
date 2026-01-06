"use client";

import React from "react";
import StartupCard from "./StartupCard";
import InvestorCard from "./InvestorCard";
import { InvestorItem, SearchType, StartupItem } from "../types";
import { Skeleton } from "@/components/ui/skeleton";

interface SearchResultsProps {
  searchType: SearchType;
  startups: StartupItem[];
  investors: InvestorItem[];
  isLoading: boolean;
  error?: string;
}

export default function SearchResults({
  searchType,
  startups,
  investors,
  isLoading,
  error,
}: SearchResultsProps) {
  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">Error: {error}</p>
        <p className="mt-4">
          Please try again later or contact support if the problem persists.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="h-full">
            <Skeleton className="h-32 w-full rounded-t-lg" />
            <div className="p-4 space-y-2">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-16 w-full" />
              <div className="flex gap-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (searchType === "startups" && (!startups || startups.length === 0)) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">
          No startups found matching your criteria.
        </p>
        <p className="mt-2">Try adjusting your filters or search query.</p>
      </div>
    );
  }

  if (searchType === "investors" && (!investors || investors.length === 0)) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">
          No investors found matching your criteria.
        </p>
        <p className="mt-2">Try adjusting your filters or search query.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {searchType === "startups" ? (
        <>
          {startups.map((startup) => (
            <StartupCard key={startup.id} startup={startup} />
          ))}
        </>
      ) : (
        <>
          {investors.map((investor) => (
            <InvestorCard key={investor.id} investor={investor} />
          ))}
        </>
      )}
    </div>
  );
}

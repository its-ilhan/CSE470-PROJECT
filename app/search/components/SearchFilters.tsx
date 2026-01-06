"use client";

import React from "react";
import { Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FilterState, SearchType } from "../types";
import FilterAccordion from "./FilterAccordion";

interface SearchFiltersProps {
  searchType: SearchType;
  filtersVisible: boolean;
  setFiltersVisible: (visible: boolean) => void;
  activeFilters: string[];
  filterState: FilterState;
  toggleFilter: (
    filter: string,
    type: "industry" | "stage" | "location" | "focus"
  ) => void;
  clearFilter: (filter: string) => void;
  clearAllFilters: () => void;
  setStartupFundingRange: (value: [number, number]) => void;
  setInvestorCheckSizeRange: (value: [number, number]) => void;
}

export default function SearchFilters({
  searchType,
  filtersVisible,
  setFiltersVisible,
  activeFilters,
  filterState,
  toggleFilter,
  clearFilter,
  clearAllFilters,
  setStartupFundingRange,
  setInvestorCheckSizeRange,
}: SearchFiltersProps) {
  if (!filtersVisible && activeFilters.length === 0) {
    return null;
  }

  return (
    <>
      {activeFilters.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {activeFilters.map((filter) => (
            <Badge key={filter} variant="secondary" className="gap-1 px-2 py-1">
              {filter}
              <button onClick={() => clearFilter(filter)} title="Remove filter">
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAllFilters}
            className="h-7 text-xs"
          >
            Clear all
          </Button>
        </div>
      )}

      {filtersVisible && (
        <div className="mb-6 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold">Filters</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setFiltersVisible(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <FilterAccordion
            searchType={searchType}
            filterState={filterState}
            toggleFilter={toggleFilter}
            setStartupFundingRange={setStartupFundingRange}
            setInvestorCheckSizeRange={setInvestorCheckSizeRange}
          />
        </div>
      )}
    </>
  );
}

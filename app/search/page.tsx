"use client";

import { useCallback, useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MainNavbar from "@/components/main-navbar";
import SearchBar from "./components/SearchBar";
import SearchFilters from "./components/SearchFilters";
import SearchResults from "./components/SearchResults";
import ErrorBoundary from "./components/ErrorBoundary";
import {
  FilterState,
  SearchType,
  StartupItem,
  InvestorItem,
  SearchParams,
} from "./types";
import {
  fetchSearchResults,
  transformUsersToStartups,
  transformUsersToInvestors,
} from "./service";
import { useDebounce } from "@/hooks/useDebounce";

export default function SearchPage() {
  // Tab and search states
  const [searchType, setSearchType] = useState<SearchType>("startups");
  const [searchQuery, setSearchQuery] = useState("");
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [sortValue, setSortValue] = useState("relevance");
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  // Result states
  const [startups, setStartups] = useState<StartupItem[]>([]);
  const [investors, setInvestors] = useState<InvestorItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(1);

  // Filter states
  const [filterState, setFilterState] = useState<FilterState>({
    industries: [],
    stages: [],
    locations: [],
    focus: [],
    fundingRange: [0, 20],
    checkSizeRange: [0, 5],
  });

  // Function to handle filter toggling
  const toggleFilter = useCallback(
    (filter: string, type: "industry" | "stage" | "location" | "focus") => {
      let currentFilters: string[] = [];

      switch (type) {
        case "industry":
          currentFilters = [...filterState.industries];
          if (currentFilters.includes(filter)) {
            setFilterState((prev) => ({
              ...prev,
              industries: prev.industries.filter((f) => f !== filter),
            }));
            setActiveFilters((prev) => prev.filter((f) => f !== filter));
          } else {
            setFilterState((prev) => ({
              ...prev,
              industries: [...prev.industries, filter],
            }));
            setActiveFilters((prev) => [...prev, filter]);
          }
          break;
        case "stage":
          currentFilters = [...filterState.stages];
          if (currentFilters.includes(filter)) {
            setFilterState((prev) => ({
              ...prev,
              stages: prev.stages.filter((f) => f !== filter),
            }));
            setActiveFilters((prev) => prev.filter((f) => f !== filter));
          } else {
            setFilterState((prev) => ({
              ...prev,
              stages: [...prev.stages, filter],
            }));
            setActiveFilters((prev) => [...prev, filter]);
          }
          break;
        case "location":
          currentFilters = [...filterState.locations];
          if (currentFilters.includes(filter)) {
            setFilterState((prev) => ({
              ...prev,
              locations: prev.locations.filter((f) => f !== filter),
            }));
            setActiveFilters((prev) => prev.filter((f) => f !== filter));
          } else {
            setFilterState((prev) => ({
              ...prev,
              locations: [...prev.locations, filter],
            }));
            setActiveFilters((prev) => [...prev, filter]);
          }
          break;
        case "focus":
          currentFilters = [...filterState.focus];
          if (currentFilters.includes(filter)) {
            setFilterState((prev) => ({
              ...prev,
              focus: prev.focus.filter((f) => f !== filter),
            }));
            setActiveFilters((prev) => prev.filter((f) => f !== filter));
          } else {
            setFilterState((prev) => ({
              ...prev,
              focus: [...prev.focus, filter],
            }));
            setActiveFilters((prev) => [...prev, filter]);
          }
          break;
      }
    },
    [filterState, setFilterState, activeFilters, setActiveFilters]
  );

  // Function to clear a single filter
  const clearFilter = useCallback(
    (filter: string) => {
      setActiveFilters((prev) => prev.filter((f) => f !== filter));

      if (filterState.industries.includes(filter)) {
        setFilterState((prev) => ({
          ...prev,
          industries: prev.industries.filter((f) => f !== filter),
        }));
      }

      if (filterState.stages.includes(filter)) {
        setFilterState((prev) => ({
          ...prev,
          stages: prev.stages.filter((f) => f !== filter),
        }));
      }

      if (filterState.locations.includes(filter)) {
        setFilterState((prev) => ({
          ...prev,
          locations: prev.locations.filter((f) => f !== filter),
        }));
      }

      if (filterState.focus.includes(filter)) {
        setFilterState((prev) => ({
          ...prev,
          focus: prev.focus.filter((f) => f !== filter),
        }));
      }
    },
    [filterState, setFilterState]
  );

  // Function to clear all filters
  const clearAllFilters = useCallback(() => {
    setActiveFilters([]);
    setFilterState({
      industries: [],
      stages: [],
      locations: [],
      focus: [],
      fundingRange: [0, 20],
      checkSizeRange: [0, 5],
    });
  }, []);

  // Search function
  const performSearch = useCallback(async () => {
    setIsLoading(true);
    setError(undefined);

    try {
      // Prepare search parameters
      const searchParams: SearchParams = {
        query: debouncedSearchQuery,
        type: searchType,
        page: currentPage,
        limit: 12,
        sort: sortValue,
      };

      // Add filter parameters if they exist
      if (filterState.industries.length > 0) {
        searchParams.industry = filterState.industries.join(",");
      }

      if (filterState.stages.length > 0) {
        searchParams.stage = filterState.stages.join(",");
      }

      if (filterState.locations.length > 0) {
        searchParams.location = filterState.locations.join(",");
      }

      if (filterState.focus.length > 0) {
        searchParams.focus = filterState.focus.join(",");
      }

      // Fetch results
      const response = await fetchSearchResults(searchParams);

      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to fetch search results");
      }

      // Transform and set results
      const transformedStartups = transformUsersToStartups(
        response.data.startups || []
      );
      const transformedInvestors = transformUsersToInvestors(
        response.data.investors || []
      );

      setStartups(transformedStartups);
      setInvestors(transformedInvestors);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unknown error occurred"
      );
      console.error("Search error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearchQuery, searchType, currentPage, sortValue, filterState]);

  // Effect to trigger search when dependencies change
  useEffect(() => {
    performSearch();
  }, [performSearch]);

  // Functions to update range sliders
  const setStartupFundingRange = useCallback((range: [number, number]) => {
    setFilterState((prev) => ({
      ...prev,
      fundingRange: range,
    }));
  }, []);

  const setInvestorCheckSizeRange = useCallback((range: [number, number]) => {
    setFilterState((prev) => ({
      ...prev,
      checkSizeRange: range,
    }));
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-900">
      <MainNavbar />

      <main className="flex-1 pt-16">
        <div className="container mx-auto max-w-7xl px-4 py-8 md:px-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight">Search</h1>
            <p className="text-slate-600 dark:text-slate-400">
              Find the perfect{" "}
              {searchType === "startups"
                ? "startup to invest in"
                : "investor for your startup"}
            </p>
          </div>

          <ErrorBoundary>
            <div className="mb-6">
              <Tabs
                defaultValue="startups"
                onValueChange={(value) => setSearchType(value as SearchType)}
                className="w-full"
              >
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="startups" className="text-sm">
                    Startups
                  </TabsTrigger>
                  <TabsTrigger value="investors" className="text-sm">
                    Investors
                  </TabsTrigger>
                </TabsList>

                <SearchBar
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  searchType={searchType}
                  filtersVisible={filtersVisible}
                  setFiltersVisible={setFiltersVisible}
                  activeFilters={activeFilters}
                  sortValue={sortValue}
                  setSortValue={setSortValue}
                />

                <SearchFilters
                  searchType={searchType}
                  filtersVisible={filtersVisible}
                  setFiltersVisible={setFiltersVisible}
                  activeFilters={activeFilters}
                  filterState={filterState}
                  toggleFilter={toggleFilter}
                  clearFilter={clearFilter}
                  clearAllFilters={clearAllFilters}
                  setStartupFundingRange={setStartupFundingRange}
                  setInvestorCheckSizeRange={setInvestorCheckSizeRange}
                />

                <TabsContent value="startups" className="mt-0">
                  <SearchResults
                    searchType="startups"
                    startups={startups}
                    investors={[]}
                    isLoading={isLoading}
                    error={error}
                  />
                </TabsContent>

                <TabsContent value="investors" className="mt-0">
                  <SearchResults
                    searchType="investors"
                    startups={[]}
                    investors={investors}
                    isLoading={isLoading}
                    error={error}
                  />
                </TabsContent>
              </Tabs>
            </div>
          </ErrorBoundary>
        </div>
      </main>
    </div>
  );
}

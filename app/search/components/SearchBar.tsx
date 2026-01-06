"use client";

import React from "react";
import { SearchIcon, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchType } from "../types";

interface SearchBarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchType: SearchType;
  filtersVisible: boolean;
  setFiltersVisible: (visible: boolean) => void;
  activeFilters: string[];
  sortValue: string;
  setSortValue: (value: string) => void;
}

export default function SearchBar({
  searchQuery,
  setSearchQuery,
  searchType,
  filtersVisible,
  setFiltersVisible,
  activeFilters,
  sortValue,
  setSortValue,
}: SearchBarProps) {
  return (
    <div className="flex flex-col md:flex-row gap-4 mb-6">
      <div className="relative flex-1">
        <SearchIcon className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
        <Input
          placeholder={`Search ${searchType} by name, description, or location...`}
          className="pl-10 py-6 text-base shadow-sm"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>
      <Button
        variant="outline"
        className="gap-2 md:w-auto h-12"
        onClick={() => setFiltersVisible(!filtersVisible)}
      >
        <Filter className="h-4 w-4" />
        Filters
        <Badge className="ml-1 h-5 w-5 rounded-full p-0 text-xs">
          {activeFilters.length}
        </Badge>
      </Button>
      <Select value={sortValue} onValueChange={setSortValue}>
        <SelectTrigger className="w-full md:w-[180px] h-12">
          <SelectValue placeholder="Sort by" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="relevance">Relevance</SelectItem>
          <SelectItem value="newest">Newest</SelectItem>
          <SelectItem value="oldest">Oldest</SelectItem>
          {searchType === "startups" ? (
            <>
              <SelectItem value="funding-high">Funding: High to Low</SelectItem>
              <SelectItem value="funding-low">Funding: Low to High</SelectItem>
            </>
          ) : (
            <>
              <SelectItem value="portfolio-large">
                Portfolio: Large to Small
              </SelectItem>
              <SelectItem value="portfolio-small">
                Portfolio: Small to Large
              </SelectItem>
            </>
          )}
        </SelectContent>
      </Select>
    </div>
  );
}

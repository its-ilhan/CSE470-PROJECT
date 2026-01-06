// Search types
export type SearchType = "startups" | "investors";

export interface FilterState {
  industries: string[];
  stages: string[];
  locations: string[];
  focus: string[];
  fundingRange: [number, number];
  checkSizeRange: [number, number];
}

export interface StartupItem {
  id: string;
  name: string;
  logo?: string;
  description?: string;
  industry?: string;
  stage?: string;
  location?: string;
  fundingRaised?: string;
  founded?: string | number;
  employees?: number;
  teamSize?: string | number;
}

export interface InvestorItem {
  id: string;
  name: string;
  logo?: string;
  description?: string;
  investmentFocus?: string;
  stage?: string;
  location?: string;
  aum?: string;
  portfolioSize?: number;
  checkSize?: string;
}

export interface SearchResult {
  startups: StartupItem[];
  investors: InvestorItem[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface SearchParams {
  query: string;
  type: string;
  page: number;
  limit: number;
  sort: string;
  industry?: string;
  stage?: string;
  location?: string;
  focus?: string;
}

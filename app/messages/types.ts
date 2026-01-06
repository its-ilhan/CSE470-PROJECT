export interface Conversation {
  id: string;
  withUser: {
    id: string;
    name: string;
    image: string;
    role?: string;
    companyName?: string;
  };
  lastMessage: {
    id: string;
    content: string;
    createdAt: string;
    isFromMe: boolean;
  };
  unreadCount: number;
}

export interface Message {
  id: string;
  content: string;
  isFromMe: boolean;
  sender: {
    id: string;
    name: string;
    image: string;
  };
  createdAt: string;
  isRead: boolean;
}

export interface User {
  id: string;
  name: string;
  image: string;
  role?: string;
  companyName?: string;
}

export type SearchType = "startups" | "investors";

export interface SearchParams {
  query: string;
  type: SearchType;
  page: number;
  limit: number;
  sort: string;
  industry?: string;
  stage?: string;
  location?: string;
  focus?: string;
}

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
  image: string | null;
  companyName: string;
  tagline?: string;
  industry?: string;
  stage?: string;
  location?: string;
  funding?: number;
  founded?: number;
}

export interface InvestorItem {
  id: string;
  name: string;
  image: string | null;
  companyName: string;
  tagline?: string;
  industry?: string;
  location?: string;
  investmentFocus?: string[];
  checkSize?: [number, number];
  portfolioSize?: number;
}

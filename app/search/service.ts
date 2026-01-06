import { ApiResponse, SearchParams, SearchResult } from "./types";

export const fetchSearchResults = async (
  params: SearchParams
): Promise<ApiResponse<SearchResult>> => {
  try {
    // Build the query string
    const queryParams = new URLSearchParams();

    if (params.query) queryParams.append("query", params.query);
    if (params.type) queryParams.append("type", params.type);
    if (params.page) queryParams.append("page", params.page.toString());
    if (params.limit) queryParams.append("limit", params.limit.toString());
    if (params.sort) queryParams.append("sort", params.sort);
    if (params.industry) queryParams.append("industry", params.industry);
    if (params.stage) queryParams.append("stage", params.stage);
    if (params.location) queryParams.append("location", params.location);
    if (params.focus) queryParams.append("focus", params.focus);

    const url = `/api/search?${queryParams.toString()}`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Error: ${response.status}`);
    }

    const data = await response.json();

    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error("Error fetching search results:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "An unknown error occurred",
    };
  }
};

// Transform raw User data to StartupItem
export const transformUsersToStartups = (users: any[]): any[] => {
  return users.map((user) => ({
    id: user._id,
    name: user.companyName || user.name,
    logo:
      user.image ||
      `/placeholder.svg?height=80&width=80&text=${user.companyName?.substring(
        0,
        2
      )}`,
    description:
      user.company?.tagline ||
      user.company?.about?.substring(0, 100) ||
      "No description available",
    industry: user.company?.industry || "Unspecified",
    stage: user.company?.fundingStage || "Unspecified",
    location: user.company?.location || "Unspecified",
    fundingRaised: "Unspecified", // This data may not be available directly in the user model
    founded: user.company?.founded || "Unspecified",
    employees: user.team?.length || 0,
  }));
};

// Transform raw User data to InvestorItem
export const transformUsersToInvestors = (users: any[]): any[] => {
  return users.map((user) => ({
    id: user._id,
    name: user.companyName || user.name,
    logo:
      user.image ||
      `/placeholder.svg?height=80&width=80&text=${user.companyName?.substring(
        0,
        2
      )}`,
    description:
      user.company?.tagline ||
      user.company?.about?.substring(0, 100) ||
      "No description available",
    investmentFocus: user.company?.investmentFocus || "Unspecified",
    stage: user.company?.fundingStage || "Unspecified",
    location: user.company?.location || "Unspecified",
    aum: user.company?.assetUnderManagement
      ? `$${user.company.assetUnderManagement}M`
      : "Unspecified",
    portfolioSize: user.company?.portfolioSize || 0,
    checkSize: "Unspecified", // This data may not be available directly in the user model
  }));
};

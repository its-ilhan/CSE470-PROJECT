"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
	BarChart3,
	ChevronRight,
	Filter,
	LineChart,
	PieChart,
	Plus,
	Search,
	TrendingUp,
} from "lucide-react";
import MainNavbar from "@/components/main-navbar";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useToast } from "@/components/ui/use-toast";
import { useRouter } from "next/navigation";
import { ClipLoader } from "react-spinners";

interface PortfolioCompany {
	_id?: string;
	id?: string;
	name: string;
	image?: string;
	logo?: string;
	industry: string;
	stage: string;
	year?: number;
	investmentDate?: string;
	investmentAmount?: string;
	equity?: string;
	valuation?: string;
	performance?: string;
	description?: string;
	metrics?: {
		arr?: string;
		growth?: string;
		runway?: string;
	};
}

export default function PortfolioPage() {
	const { data: session, status } = useSession();
	const { toast } = useToast();
	const router = useRouter();
	const [loading, setLoading] = useState(true);
	const [portfolioCompanies, setPortfolioCompanies] = useState<
		PortfolioCompany[]
	>([]);
	const [activeTab, setActiveTab] = useState("all");
	const [searchQuery, setSearchQuery] = useState("");
	const [stats, setStats] = useState({
		totalInvestment: "$0",
		companiesCount: 0,
		averageMOIC: "0x",
		industriesCount: 0,
		portfolioValue: "$0",
	});

	// Fetch portfolio companies from the database
	useEffect(() => {
		async function fetchPortfolio() {
			if (status === "unauthenticated") {
				toast({
					title: "Unauthorized",
					description:
						"You need to be logged in to access this page.",
					variant: "destructive",
				});
				router.push("/auth/login");
				return;
			}

			if (status === "authenticated") {
				try {
					setLoading(true);
					const response = await fetch("/api/company");
					const userData = await response.json();

					if (userData.portfolioCompanies) {
						// Transform the data to match our component's expected format
						const transformedCompanies =
							userData.portfolioCompanies.map((company: any) => {
								// Assign performance based on stage/description (this is a simple heuristic)
								let performance = "stable";
								if (company.description) {
									const desc =
										company.description.toLowerCase();
									if (
										desc.includes("grow") ||
										company.stage === "Series A"
									) {
										performance = "growing";
									} else if (
										desc.includes("excel") ||
										company.stage === "Series B"
									) {
										performance = "excelling";
									} else if (
										desc.includes("struggl") ||
										desc.includes("challeng")
									) {
										performance = "struggling";
									}
								}

								// Generate some metrics based on company data
								const metrics = {
									arr: `$${(Math.random() * 5 + 0.5).toFixed(
										1
									)}M`,
									growth: `${Math.round(
										Math.random() * 150 + 50
									)}%`,
									runway: `${Math.round(
										Math.random() * 18 + 6
									)} months`,
								};

								// Use the year to create an investment date
								const months = [
									"January",
									"February",
									"March",
									"April",
									"May",
									"June",
									"July",
									"August",
									"September",
									"October",
									"November",
									"December",
								];
								const investmentMonth =
									months[
										Math.floor(
											Math.random() * months.length
										)
									];

								return {
									id:
										company._id ||
										company.id ||
										String(Math.random()),
									name: company.name,
									logo:
										company.image ||
										`/placeholder.svg?height=80&width=80&text=${company.name.substring(
											0,
											2
										)}`,
									industry: company.industry || "Technology",
									stage: company.stage || "Seed",
									year: company.year,
									investmentDate: company.year
										? `${investmentMonth} ${company.year}`
										: "2023",
									investmentAmount: `$${(
										Math.random() * 4 +
										0.5
									).toFixed(1)}M`,
									equity: `${Math.round(
										Math.random() * 20 + 5
									)}%`,
									valuation: `$${(
										Math.random() * 40 +
										5
									).toFixed(1)}M`,
									performance: performance,
									description: company.description,
									metrics: metrics,
								};
							});

						setPortfolioCompanies(transformedCompanies);

						// Calculate portfolio statistics
						calculateStats(transformedCompanies);
					}
				} catch (error) {
					console.error("Error fetching portfolio:", error);
					toast({
						title: "Error",
						description: "Failed to fetch portfolio data.",
						variant: "destructive",
					});
				} finally {
					setLoading(false);
				}
			}
		}

		fetchPortfolio();
	}, [status, router, toast]);

	// Calculate portfolio statistics
	function calculateStats(companies: PortfolioCompany[]) {
		if (companies.length === 0) {
			return;
		}

		// Extract investment amounts and sum them up
		const totalInvestment = companies.reduce((sum, company) => {
			const amount = company.investmentAmount
				? parseFloat(company.investmentAmount.replace(/[^0-9.]/g, ""))
				: 0;
			return sum + amount;
		}, 0);

		// Calculate portfolio value (sum of valuations)
		const portfolioValue = companies.reduce((sum, company) => {
			const value = company.valuation
				? parseFloat(company.valuation.replace(/[^0-9.]/g, ""))
				: 0;
			return sum + value;
		}, 0);

		// Calculate MOIC (Multiple on Invested Capital)
		const moic = totalInvestment > 0 ? portfolioValue / totalInvestment : 0;

		// Count unique industries
		const uniqueIndustries = new Set(
			companies.map((company) => company.industry)
		);

		setStats({
			totalInvestment: `$${totalInvestment.toFixed(1)}M`,
			companiesCount: companies.length,
			averageMOIC: `${moic.toFixed(1)}x`,
			industriesCount: uniqueIndustries.size,
			portfolioValue: `$${portfolioValue.toFixed(1)}M`,
		});
	}

	// Filter companies based on active tab and search query
	const filteredCompanies = portfolioCompanies.filter((company) => {
		const matchesTab =
			activeTab === "all" ||
			(activeTab === "growing" && company.performance === "growing") ||
			(activeTab === "excelling" &&
				company.performance === "excelling") ||
			(activeTab === "struggling" &&
				company.performance === "struggling") ||
			(activeTab === "stable" && company.performance === "stable");

		const matchesSearch =
			searchQuery === "" ||
			company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
			company.industry.toLowerCase().includes(searchQuery.toLowerCase());

		return matchesTab && matchesSearch;
	});

	if (loading) {
		return (
			<div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-900">
				<MainNavbar />
				<div className="flex-1 flex items-center justify-center">
					<div className="text-center">
						<ClipLoader size={48} color="#4f46e5" />
						<p className="mt-4 text-slate-500 dark:text-slate-400">
							Loading portfolio data...
						</p>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-900 mt-20">
			<MainNavbar />

			<main className="flex-1 pt-16 p-4 md:p-6">
				<div className="container mx-auto max-w-7xl">
					<div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
						<div>
							<h1 className="text-3xl font-bold tracking-tight">
								Portfolio
							</h1>
							<p className="text-slate-600 dark:text-slate-400">
								Manage and track your investments
							</p>
						</div>
						<Button asChild>
							<Link href="/profile/investor/edit">
								<Plus className="mr-2 h-4 w-4" />
								Add Investment
							</Link>
						</Button>
					</div>

					{/* Portfolio Overview */}
					{/* <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
						<Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
							<CardHeader className="flex flex-row items-center justify-between pb-2">
								<CardTitle className="text-sm font-medium">
									Total Investments
								</CardTitle>
								<TrendingUp className="h-4 w-4 text-slate-500 dark:text-slate-400" />
							</CardHeader>
							<CardContent>
								<div className="text-2xl font-bold">
									{stats.totalInvestment}
								</div>
								<p className="text-xs text-slate-500 dark:text-slate-400">
									Across {stats.companiesCount} companies
								</p>
							</CardContent>
						</Card>
						<Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
							<CardHeader className="flex flex-row items-center justify-between pb-2">
								<CardTitle className="text-sm font-medium">
									Portfolio Value
								</CardTitle>
								<BarChart3 className="h-4 w-4 text-slate-500 dark:text-slate-400" />
							</CardHeader>
							<CardContent>
								<div className="text-2xl font-bold">
									{stats.portfolioValue}
								</div>
								<p className="text-xs text-green-500 dark:text-green-400">
									+
									{Math.round(
										(parseFloat(
											stats.portfolioValue.replace(
												/[^0-9.]/g,
												""
											)
										) /
											parseFloat(
												stats.totalInvestment.replace(
													/[^0-9.]/g,
													""
												)
											) -
											1) *
											100
									)}
									% from initial investment
								</p>
							</CardContent>
						</Card>
						<Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
							<CardHeader className="flex flex-row items-center justify-between pb-2">
								<CardTitle className="text-sm font-medium">
									Average MOIC
								</CardTitle>
								<LineChart className="h-4 w-4 text-slate-500 dark:text-slate-400" />
							</CardHeader>
							<CardContent>
								<div className="text-2xl font-bold">
									{stats.averageMOIC}
								</div>
								<p className="text-xs text-slate-500 dark:text-slate-400">
									Unrealized
								</p>
							</CardContent>
						</Card>
						<Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
							<CardHeader className="flex flex-row items-center justify-between pb-2">
								<CardTitle className="text-sm font-medium">
									Portfolio Distribution
								</CardTitle>
								<PieChart className="h-4 w-4 text-slate-500 dark:text-slate-400" />
							</CardHeader>
							<CardContent>
								<div className="text-2xl font-bold">
									{stats.industriesCount}
								</div>
								<p className="text-xs text-slate-500 dark:text-slate-400">
									Industries represented
								</p>
							</CardContent>
						</Card>
					</div> */}

					{/* Portfolio Companies */}
					<div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
						<Tabs
							defaultValue="all"
							value={activeTab}
							onValueChange={setActiveTab}
							className="w-full sm:w-auto"
						>
							<TabsList>
								<TabsTrigger value="all">All</TabsTrigger>
								<TabsTrigger value="excelling">
									Excelling
								</TabsTrigger>
								<TabsTrigger value="growing">
									Growing
								</TabsTrigger>
								<TabsTrigger value="stable">Stable</TabsTrigger>
								<TabsTrigger value="struggling">
									Struggling
								</TabsTrigger>
							</TabsList>
						</Tabs>

						<div className="flex items-center gap-2">
							<div className="relative flex-1">
								<Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
								<Input
									placeholder="Search companies..."
									className="pl-9 w-full sm:w-[250px]"
									value={searchQuery}
									onChange={(e) =>
										setSearchQuery(e.target.value)
									}
								/>
							</div>
							<Button variant="outline" size="icon">
								<Filter className="h-4 w-4" />
							</Button>
						</div>
					</div>

					<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
						{filteredCompanies.length > 0 ? (
							filteredCompanies.map((company) => (
								<div key={company.id}>
									<Card className="h-full overflow-hidden backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50 transition-all duration-200 hover:shadow-md hover:translate-y-[-2px]">
										<CardContent className="p-6">
											<div className="flex items-center gap-4 mb-4">
												<div className="h-16 w-16 overflow-hidden rounded-lg">
													<img
														src={
															company.logo ||
															"/placeholder.svg"
														}
														alt={company.name}
														className="h-full w-full object-cover"
													/>
												</div>
												<div>
													<h2 className="text-xl font-bold">
														{company.name}
													</h2>
													<div className="flex items-center gap-2">
														<Badge>
															{company.stage}
														</Badge>
														<span className="text-sm text-slate-500 dark:text-slate-400">
															{company.industry}
														</span>
													</div>
												</div>
											</div>

											<div className="space-y-3">
												<div className="grid grid-cols-2 gap-2 text-sm">
													<div>
														<p className="text-slate-500 dark:text-slate-400">
															Investment
														</p>
														<p className="font-medium">
															{
																company.investmentAmount
															}
														</p>
													</div>
													<div>
														<p className="text-slate-500 dark:text-slate-400">
															Equity
														</p>
														<p className="font-medium">
															{company.equity}
														</p>
													</div>
													<div>
														<p className="text-slate-500 dark:text-slate-400">
															Valuation
														</p>
														<p className="font-medium">
															{company.valuation}
														</p>
													</div>
													<div>
														<p className="text-slate-500 dark:text-slate-400">
															Invested
														</p>
														<p className="font-medium">
															{
																company.investmentDate
															}
														</p>
													</div>
												</div>

												<div className="pt-3 border-t border-slate-200 dark:border-slate-700">
													<div className="grid grid-cols-3 gap-2 text-sm">
														<div>
															<p className="text-slate-500 dark:text-slate-400">
																ARR
															</p>
															<p className="font-medium">
																{company.metrics
																	?.arr ||
																	"N/A"}
															</p>
														</div>
														<div>
															<p className="text-slate-500 dark:text-slate-400">
																Growth
															</p>
															<p className="font-medium">
																{company.metrics
																	?.growth ||
																	"N/A"}
															</p>
														</div>
														<div>
															<p className="text-slate-500 dark:text-slate-400">
																Runway
															</p>
															<p className="font-medium">
																{company.metrics
																	?.runway ||
																	"N/A"}
															</p>
														</div>
													</div>
												</div>

												<div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-700">
													<Badge
														variant="outline"
														className={`
                              ${
									company.performance === "excelling"
										? "border-green-500 text-green-500"
										: ""
								}
                              ${
									company.performance === "growing"
										? "border-blue-500 text-blue-500"
										: ""
								}
                              ${
									company.performance === "stable"
										? "border-yellow-500 text-yellow-500"
										: ""
								}
                              ${
									company.performance === "struggling"
										? "border-red-500 text-red-500"
										: ""
								}
                            `}
													>
														{company.performance
															? company.performance
																	.charAt(0)
																	.toUpperCase() +
															  company.performance.slice(
																	1
															  )
															: "Stable"}
													</Badge>
													{/* <Button
														variant="ghost"
														size="sm"
														className="gap-1"
													>
														Details{" "}
														<ChevronRight className="h-4 w-4" />
													</Button> */}
												</div>
											</div>
										</CardContent>
									</Card>
								</div>
							))
						) : (
							<div className="col-span-full">
								<Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
									<CardHeader>
										<CardTitle className="text-center">
											No companies found
										</CardTitle>
									</CardHeader>
									<CardContent>
										<p className="text-center text-slate-500 dark:text-slate-400">
											{searchQuery
												? "No companies match your search criteria. Try a different search term."
												: "You don't have any portfolio companies yet. Add some in your profile settings."}
										</p>
										{!searchQuery && (
											<div className="flex justify-center mt-4">
												<Button asChild>
													<Link href="/profile/investor/edit">
														<Plus className="mr-2 h-4 w-4" />
														Add Portfolio Company
													</Link>
												</Button>
											</div>
										)}
									</CardContent>
								</Card>
							</div>
						)}
					</div>
				</div>
			</main>
		</div>
	);
}

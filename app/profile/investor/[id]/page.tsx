"use client";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
	Award,
	BarChart3,
	Building,
	DollarSign,
	Edit,
	Globe,
	Mail,
	MapPin,
	PieChart,
	Share2,
	TrendingUp,
	MessageSquare,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useToast } from "@/components/ui/use-toast";
import { ClipLoader } from "react-spinners";
import MainNavbar from "@/components/main-navbar";
import ConnectionButton from "@/components/ConnectionButton";

export default function InvestorProfile() {
	const [user, setUser] = useState<any>(null);
	const [loading, setLoading] = useState<boolean>(true);
	const [connectionStatus, setConnectionStatus] = useState({
		isConnected: false,
		hasPendingRequest: false,
		hasReceivedRequest: false
	});
	const params = useParams();
	const id = params?.id;
	const { data: session, status } = useSession();
	const { toast } = useToast();
	const router = useRouter();

	async function fetchUserProfile() {
		setLoading(true);
		const response = await fetch(`/api/profile/get-profile/${id}`, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
			},
		});
		if (!response.ok) {
			throw new Error("Failed to fetch user profile");
		}
		const data = await response.json();
		setLoading(false);
		return data;
	}

	async function fetchConnectionStatus() {
		if (!session?.user?.id || !id) return;
		
		const response = await fetch('/api/connections', {
			method: 'GET',
			headers: {
				'Content-Type': 'application/json',
			},
		});

		if (!response.ok) {
			throw new Error('Failed to fetch connection status');
		}

		const data = await response.json();
		setConnectionStatus({
			isConnected: data.connections.some((conn: any) => conn._id === id),
			hasPendingRequest: data.sentRequests.some((req: any) => req._id === id),
			hasReceivedRequest: data.receivedRequests.some((req: any) => req._id === id)
		});
	}

	useEffect(() => {
		try {
			fetchUserProfile()
				.then((data) => {
					setUser(data);
				})
				.catch((error) => {
					console.error("Error fetching user profile:", error);
					toast({
						title: "Error",
						description: "Failed to fetch user profile.",
						variant: "destructive",
					});
				});
			
			if (status === "authenticated" && session.user.id !== id) {
				fetchConnectionStatus();
			}
		} catch (error) {
			console.error("Error:", error);
		}
	}, [id, status, session]);

	if (loading) {
		return (
			<div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
				<ClipLoader size={48} color="#4f46e5" />
			</div>
		);
	}

	return (
		<div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-900">
			<main className="flex-1 pt-16">
				<div className="relative h-48 w-full bg-gradient-to-r from-primary/20 to-primary/40 md:h-64">
					<div className="absolute -bottom-16 left-4 flex items-end md:left-6">
						<div className="h-32 w-32 overflow-hidden rounded-xl border-4 border-white bg-white shadow-md dark:border-slate-800 dark:bg-slate-800 md:h-36 md:w-36">
							<img
								src={
									(user && user.image) ||
									"/placeholder.svg?height=144&width=144&text=TN"
								}
								alt="Profile Picture"
								className="h-full w-full object-cover"
							/>
						</div>
					</div>
				</div>
				<div className="container mx-auto max-w-7xl px-4 pt-20 md:px-6 md:pt-24">
					<div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
						<div>
							<h1 className="text-3xl font-bold tracking-tight">
								{user && user.companyName}
							</h1>
							<p className="text-slate-600 dark:text-slate-400">
								{(user &&
									user.company &&
									user.company.tagline) ||
									""}
							</p>
							<div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500 dark:text-slate-400">
								{user && user.company && (
									<div className="flex items-center gap-1">
										<Building className="h-4 w-4" />
										<span>
											{(user && user.company.industry) ||
												""}
										</span>
									</div>
								)}

								{user && user.company && (
									<div className="flex items-center gap-1">
										<MapPin className="h-4 w-4" />
										<span>
											{user.company.location || ""}
										</span>
									</div>
								)}

								{user &&
									user.company &&
									user.company.website && (
										<div className="flex items-center gap-1">
											<Globe className="h-4 w-4" />
											<a
												href={user.company.website}
												target="_blank"
												className="text-primary hover:underline"
											>
												{user.company.website}
											</a>
										</div>
									)}
								{user &&
									user.company &&
									user.company.contactEmail && (
										<div className="flex items-center gap-1">
											<Mail className="h-4 w-4" />
											<a
												href={`mailto:${
													user &&
													user.company.contactEmail
												}`}
												rel="noopener noreferrer"
												className="text-primary hover:underline"
											>
												{user &&
													user.company.contactEmail}
											</a>
										</div>
									)}
							</div>
						</div>
						<div className="flex flex-wrap gap-2">
							<Button
								variant="outline"
								size="sm"
								className="gap-2"
								onClick={() => {
									if (typeof window !== "undefined") {
										const currentUrl = window.location.href;
										navigator.clipboard
											.writeText(currentUrl)
											.then(() => {
												toast({
													title: "Copied!",
													description:
														"URL copied to clipboard.",
													variant: "default",
												});
											})
											.catch((err) => {
												console.error(
													"Failed to copy URL:",
													err
												);
												toast({
													title: "Error",
													description:
														"Failed to copy URL.",
													variant: "destructive",
												});
											});
									}
								}}
							>
								<Share2 className="h-4 w-4" />
								Share
							</Button>
							{status === "authenticated" &&
								session.user.id !== id && (
									<>
										<ConnectionButton
											targetUserId={id as string}
											isConnected={connectionStatus.isConnected}
											hasPendingRequest={connectionStatus.hasPendingRequest}
											hasReceivedRequest={connectionStatus.hasReceivedRequest}
											onConnectionChange={fetchConnectionStatus}
										/>
										<Button
											size="sm"
											className="gap-2"
											onClick={() => {
												router.push(
													`/messages?recipient=${id}`
												);
											}}
										>
											<MessageSquare className="h-4 w-4" />
											Message
										</Button>
									</>
								)}
							{status === "authenticated" &&
								session.user.roles &&
								session.user.id === id && (
									<Link
										href={`/profile/${session?.user?.roles[0]}/edit`}
									>
										<Button size="sm" className="gap-2">
											<Edit className="h-4 w-4" />
											Edit Profile
										</Button>
									</Link>
								)}
						</div>
					</div>

					<Tabs defaultValue="overview" className="mt-8">
						<TabsList className="grid w-full grid-cols-4 md:w-auto">
							<TabsTrigger value="overview">Overview</TabsTrigger>
							<TabsTrigger value="portfolio">
								Portfolio
							</TabsTrigger>
							<TabsTrigger value="team">Team</TabsTrigger>
							<TabsTrigger value="investment-thesis">
								Investment Thesis
							</TabsTrigger>
							{/* <TabsTrigger value="performance">
								Performance
							</TabsTrigger> */}
						</TabsList>
						<TabsContent value="overview" className="mt-6">
							<div className="grid gap-6 md:grid-cols-3">
								<div className="md:col-span-2">
									<Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
										<CardHeader>
											<CardTitle>
												About {user && user.companyName}
											</CardTitle>
										</CardHeader>
										<CardContent className="space-y-4">
											<p>
												{user &&
												user.company &&
												user.company.about
													? user.company.about
													: "No description available"}
											</p>
										</CardContent>
									</Card>

									<Card className="mt-6 backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
										<CardHeader>
											<CardTitle>
												Portfolio Highlights
											</CardTitle>
										</CardHeader>
										<CardContent>
											<div className="grid gap-4 md:grid-cols-3">
												{user?.portfolioCompanies &&
												user.portfolioCompanies.length >
													0 ? (
													user.portfolioCompanies
														.slice(0, 6)
														.map(
															(
																company: any,
																i: number
															) => (
																<div
																	key={i}
																	className="group relative overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700"
																>
																	<img
																		src={
																			company.image ||
																			`/placeholder.svg?height=120&width=200&text=${
																				company.name?.substring(
																					0,
																					2
																				) ||
																				"Co"
																			}`
																		}
																		alt={
																			company.name ||
																			"Portfolio Company"
																		}
																		className="w-full object-cover transition-transform duration-300 group-hover:scale-105"
																	/>
																	<div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 to-transparent p-3 text-white">
																		<div>
																			<h4 className="font-medium">
																				{
																					company.name
																				}
																			</h4>
																			<p className="text-xs text-slate-300">
																				{
																					company.industry
																				}{" "}
																				{company.stage
																					? `• ${company.stage}`
																					: ""}
																			</p>
																		</div>
																	</div>
																</div>
															)
														)
												) : (
													<div className="col-span-3 text-center py-8">
														<p className="text-slate-500 dark:text-slate-400">
															No portfolio
															companies to display
														</p>
													</div>
												)}
											</div>
											<div className="mt-4 text-center">
												<Button
													variant="outline"
													size="sm"
													asChild
												>
													<Link href="/portfolio">
														View All Portfolio
														Companies
													</Link>
												</Button>
											</div>
										</CardContent>
									</Card>
								</div>

								<div className="space-y-6">
									<Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
										<CardHeader>
											<CardTitle>Firm Details</CardTitle>
										</CardHeader>
										<CardContent className="space-y-4">
											<div>
												<h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
													Founded
												</h3>
												<p>
													{user &&
													user.company &&
													user.company.founded
														? user.company.founded
														: "N/A"}
												</p>
											</div>
											<div>
												<h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
													Assets Under Management
												</h3>
												<p>
													{user &&
													user.company &&
													user.company
														.assetUnderManagement
														? `$${user.company.assetUnderManagement.toLocaleString()}`
														: "N/A"}
												</p>
											</div>
											<div>
												<h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
													Team Size
												</h3>
												<p>
													{user && user.team
														? user.team.length
														: 0}{" "}
													professionals
												</p>
											</div>
											{/* <div>
												<h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
													Portfolio Companies
												</h3>
												<p>42 active investments</p>
											</div>
											<div>
												<h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
													Exits
												</h3>
												<p>12 successful exits</p>
											</div> */}
										</CardContent>
									</Card>

									{/* <Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
										<CardHeader>
											<CardTitle>
												Investment Criteria
											</CardTitle>
										</CardHeader>
										<CardContent className="space-y-4">
											<div>
												<h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
													Stage
												</h3>
												<p>Seed to Series A</p>
											</div>
											<div>
												<h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
													Check Size
												</h3>
												<p>$500K - $3M initial</p>
											</div>
											<div>
												<h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
													Industries
												</h3>
												<p>
													SaaS, AI/ML, Fintech,
													Healthcare
												</p>
											</div>
											<div>
												<h3 className="text-sm font-medium text-slate-500 dark:text-slate-400">
													Geography
												</h3>
												<p>North America, Europe</p>
											</div>
										</CardContent>
									</Card> */}
								</div>
							</div>
						</TabsContent>
						<TabsContent value="portfolio" className="mt-6">
							<Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
								<CardHeader>
									<CardTitle>Portfolio Companies</CardTitle>
									<CardDescription>
										Our investments across different sectors
										and stages
									</CardDescription>
								</CardHeader>
								<CardContent>
									{user?.portfolioCompanies &&
									user.portfolioCompanies.length > 0 ? (
										<div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
											{user.portfolioCompanies.map(
												(
													company: any,
													index: number
												) => (
													<div
														key={index}
														className="group overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 transition-all duration-200 hover:shadow-md"
													>
														<div className="relative h-40 overflow-hidden">
															<img
																src={
																	company.image ||
																	`/placeholder.svg?height=160&width=320&text=${
																		company.name?.substring(
																			0,
																			2
																		) ||
																		"Co"
																	}`
																}
																alt={
																	company.name ||
																	"Portfolio Company"
																}
																className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
															/>
															{company.stage && (
																<div className="absolute top-2 right-2 rounded-full bg-primary/90 px-2 py-1 text-xs font-medium text-white">
																	{
																		company.stage
																	}
																</div>
															)}
														</div>
														<div className="p-4">
															<h3 className="font-semibold">
																{company.name ||
																	"Unnamed Company"}
															</h3>
															<p className="mb-2 text-sm text-primary">
																{company.industry ||
																	"Unspecified industry"}
															</p>
															<p className="text-sm text-slate-600 dark:text-slate-300">
																{company.description ||
																	"No description available."}
															</p>
															<div className="mt-4 flex items-center justify-between">
																<span className="text-xs text-slate-500 dark:text-slate-400">
																	{company.year
																		? `Invested ${company.year}`
																		: "Date unknown"}
																</span>
																<Button
																	variant="outline"
																	size="sm"
																	disabled={
																		true
																	}
																>
																	View
																</Button>
															</div>
														</div>
													</div>
												)
											)}
										</div>
									) : (
										<div className="text-center py-10">
											<div className="mx-auto w-16 h-16 mb-4 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
												<Building className="w-8 h-8 text-slate-400" />
											</div>
											<h3 className="text-lg font-medium mb-2">
												No portfolio companies yet
											</h3>
											<p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto">
												{session?.user?.id === id
													? "Add your portfolio companies by editing your profile."
													: "This investor hasn't added any portfolio companies yet."}
											</p>
											{session?.user?.id === id && (
												<Button
													variant="outline"
													className="mt-4"
													asChild
												>
													<Link href="/profile/investor/edit">
														<Edit className="mr-2 h-4 w-4" />
														Edit Profile
													</Link>
												</Button>
											)}
										</div>
									)}
								</CardContent>
							</Card>
						</TabsContent>
						<TabsContent value="team" className="mt-6">
							<Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
								<CardHeader>
									<CardTitle>Investment Team</CardTitle>
									<CardDescription>
										Meet the people behind{" "}
										{user && user.companyName}
									</CardDescription>
								</CardHeader>
								<CardContent>
									<div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
										{user &&
											user.team &&
											user.team.map(
												(member: any, i: any) => (
													<div
														key={i}
														className="flex flex-col items-center rounded-lg border border-slate-200 p-4 text-center dark:border-slate-700"
													>
														<div className="mb-4 h-24 w-24 overflow-hidden rounded-full">
															<img
																src={`${
																	member.image ||
																	`/placeholder.svg?height=96&width=96&text=${
																		member.name.split(
																			" "
																		)[0][0]
																	}${
																		member.name.split(
																			" "
																		)[1][0]
																	}`
																}`}
																alt={
																	member.name
																}
																className="h-full w-full object-cover"
															/>
														</div>
														<h3 className="font-semibold">
															{member.name}
														</h3>
														<p className="mb-2 text-sm text-primary">
															{member.role}
														</p>
														<p className="text-sm text-slate-600 dark:text-slate-300">
															{member.bio}
														</p>
													</div>
												)
											)}
									</div>
								</CardContent>
							</Card>
						</TabsContent>
						<TabsContent value="investment-thesis" className="mt-6">
							<Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
								<CardHeader>
									<CardTitle>Investment Thesis</CardTitle>
									<CardDescription>
										Our approach to identifying and
										supporting promising startups
									</CardDescription>
								</CardHeader>
								<CardContent className="space-y-6">
									<div>
										<h3 className="mb-2 text-xl font-semibold">
											Our Philosophy
										</h3>
										<p className="text-slate-600 dark:text-slate-300">
											{user?.investmentThesis
												?.philosophy ||
												"No investment philosophy has been added yet."}
										</p>
									</div>

									<div className="grid gap-6 md:grid-cols-2">
										<div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
											<h3 className="mb-2 font-semibold">
												What We Look For
											</h3>
											<ul className="space-y-2 text-slate-600 dark:text-slate-300">
												{user?.investmentThesis
													?.lookingFor &&
												user.investmentThesis.lookingFor
													.length > 0 ? (
													user.investmentThesis.lookingFor.map(
														(
															item: any,
															idx: number
														) => (
															<li
																key={idx}
																className="flex items-start"
															>
																<span className="mr-2 mt-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-primary text-xs">
																	•
																</span>
																<span>
																	{item}
																</span>
															</li>
														)
													)
												) : (
													<li>
														No preferences specified
														yet.
													</li>
												)}
											</ul>
										</div>

										<div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
											<h3 className="mb-2 font-semibold">
												How We Help
											</h3>
											<ul className="space-y-2 text-slate-600 dark:text-slate-300">
												{user?.investmentThesis
													?.helpProvided &&
												user.investmentThesis
													.helpProvided.length > 0 ? (
													user.investmentThesis.helpProvided.map(
														(
															item: any,
															idx: number
														) => (
															<li
																key={idx}
																className="flex items-start"
															>
																<span className="mr-2 mt-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-primary text-xs">
																	•
																</span>
																<span>
																	{item}
																</span>
															</li>
														)
													)
												) : (
													<li>
														No support details
														specified yet.
													</li>
												)}
											</ul>
										</div>
									</div>

									<div>
										<h3 className="mb-2 text-xl font-semibold">
											Focus Areas
										</h3>
										<div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
											{user?.investmentThesis
												?.focusAreas &&
											user.investmentThesis.focusAreas
												.length > 0 ? (
												user.investmentThesis.focusAreas.map(
													(
														area: any,
														idx: number
													) => (
														<div
															key={idx}
															className="rounded-lg border border-slate-200 p-4 dark:border-slate-700"
														>
															<h4 className="mb-2 font-medium">
																{area}
															</h4>
														</div>
													)
												)
											) : (
												<div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700 md:col-span-4 text-center">
													<p className="text-slate-500">
														No focus areas specified
														yet.
													</p>
												</div>
											)}
										</div>
									</div>

									<div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
										{user?.investmentThesis?.stage && (
											<div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
												<h3 className="mb-2 font-medium">
													Stage
												</h3>
												<p>
													{user.investmentThesis.stage
														.replace(/-/g, " to ")
														.split("-")
														.map(
															(word: string) =>
																word
																	.charAt(0)
																	.toUpperCase() +
																word.slice(1)
														)
														.join(" ")}
												</p>
											</div>
										)}

										{(user?.investmentThesis
											?.checkSizeMin !== undefined ||
											user?.investmentThesis
												?.checkSizeMax !==
												undefined) && (
											<div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
												<h3 className="mb-2 font-medium">
													Check Size
												</h3>
												<p>
													{user?.investmentThesis
														?.checkSizeMin
														? `$${user.investmentThesis.checkSizeMin.toLocaleString()}`
														: "$0"}
													{" - "}
													{user?.investmentThesis
														?.checkSizeMax
														? `$${user.investmentThesis.checkSizeMax.toLocaleString()}`
														: ""}
												</p>
											</div>
										)}

										{user?.investmentThesis
											?.geographicFocus &&
											user.investmentThesis
												.geographicFocus.length > 0 && (
												<div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
													<h3 className="mb-2 font-medium">
														Geography
													</h3>
													<p>
														{user.investmentThesis.geographicFocus.join(
															", "
														)}
													</p>
												</div>
											)}
									</div>
								</CardContent>
							</Card>
						</TabsContent>
						<TabsContent value="performance" className="mt-6">
							<Card className="backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50">
								<CardHeader>
									<CardTitle>Fund Performance</CardTitle>
									<CardDescription>
										Track record and key performance metrics
									</CardDescription>
								</CardHeader>
								<CardContent>
									{user?.performanceMetrics ? (
										<>
											<div className="mb-6 grid gap-6 md:grid-cols-3">
												<div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700 text-center">
													<DollarSign className="mx-auto mb-2 h-8 w-8 text-primary" />
													<h3 className="text-2xl font-bold">
														{user.performanceMetrics
															.moic
															? `${user.performanceMetrics.moic}x`
															: "N/A"}
													</h3>
													<p className="text-sm text-slate-500 dark:text-slate-400">
														Average MOIC
													</p>
												</div>
												<div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700 text-center">
													<TrendingUp className="mx-auto mb-2 h-8 w-8 text-primary" />
													<h3 className="text-2xl font-bold">
														{user.performanceMetrics
															.irr
															? `${user.performanceMetrics.irr}%`
															: "N/A"}
													</h3>
													<p className="text-sm text-slate-500 dark:text-slate-400">
														IRR
													</p>
												</div>
												<div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700 text-center">
													<Award className="mx-auto mb-2 h-8 w-8 text-primary" />
													<h3 className="text-2xl font-bold">
														{user.performanceMetrics
															.exits ?? "N/A"}
													</h3>
													<p className="text-sm text-slate-500 dark:text-slate-400">
														Successful Exits
													</p>
												</div>
											</div>

											<div className="text-center py-6 border-t border-slate-200 dark:border-slate-700">
												<p className="text-sm text-slate-500 dark:text-slate-400">
													The detailed fund-level
													performance data and
													visualizations are available
													to registered users.
												</p>
												{status !== "authenticated" && (
													<Button
														className="mt-4"
														asChild
													>
														<Link href="/auth/login">
															Sign in to view
															detailed metrics
														</Link>
													</Button>
												)}
											</div>
										</>
									) : (
										<div className="text-center py-10">
											<div className="mx-auto w-16 h-16 mb-4 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
												<BarChart3 className="w-8 h-8 text-slate-400" />
											</div>
											<h3 className="text-lg font-medium mb-2">
												No performance data available
											</h3>
											<p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto">
												{session?.user?.id === id
													? "Add your fund's performance metrics by editing your profile."
													: "This investor hasn't added any performance metrics yet."}
											</p>
											{session?.user?.id === id && (
												<Button
													variant="outline"
													className="mt-4"
													asChild
												>
													<Link href="/profile/investor/edit">
														<Edit className="mr-2 h-4 w-4" />
														Edit Profile
													</Link>
												</Button>
											)}
										</div>
									)}
								</CardContent>
							</Card>
						</TabsContent>
					</Tabs>
				</div>
			</main>
		</div>
	);
}

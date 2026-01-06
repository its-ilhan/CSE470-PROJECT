"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Building,
	Globe,
	Mail,
	MapPin,
	Save,
	Upload,
	Users,
	Plus,
} from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { ClipLoader } from "react-spinners";
import { useSession } from "next-auth/react";
import { uploadPhoto } from "@/lib/uploadPhoto";
import { useRouter } from "next/navigation";

export default function InvestorProfileEdit() {
	const [saving, setSaving] = useState(false);
	const { toast } = useToast();
	const [fetching, setFetching] = useState(true);
	const { data: session, status } = useSession();
	const [companyName, setCompanyName] = useState("");
	const [image, setImage] = useState("");
	const [uploadingImage, setUploadingImage] = useState(false);
	const router = useRouter();
	const [form, setForm] = useState({
		founded: "",
		website: "",
		contactEmail: "",
		location: "",
		industry: "",
		fundingStage: "",
		tagline: "",
		about: "",
		assetUnderManagement: 0,
	});
	const [teamMembers, setTeamMembers] = useState([
		{
			name: "",
			role: "",
			bio: "",
			image: "",
			loading: false,
		},
	]);
	const [investmentThesis, setInvestmentThesis] = useState({
		philosophy: "",
		lookingFor: ["", "", "", ""],
		helpProvided: ["", "", "", ""],
		focusAreas: ["", "", "", ""],
		stage: "seed-series-a",
		checkSizeMin: 0,
		checkSizeMax: 0,
		geographicFocus: ["", ""],
	});
	const [portfolioCompanies, setPortfolioCompanies] = useState<any[]>([]);
	const [performanceMetrics, setPerformanceMetrics] = useState({
		moic: 0,
		irr: 0,
		exits: 0,
	});
	const [teamForm, setTeamForm] = useState({
		name: "",
		role: "",
		bio: "",
		image: "",
		loading: false,
	});
	const [newPortfolioCompany, setNewPortfolioCompany] = useState({
		name: "",
		image: "",
		stage: "seed",
		year: new Date().getFullYear(),
		industry: "",
		description: "",
		loading: false,
	});

	const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		setUploadingImage(true);
		const file = e.target.files?.[0];
		if (!file) return;

		const uploadedUrl = await uploadPhoto(file);

		if (uploadedUrl) {
			setImage(uploadedUrl);
			toast({
				title: "File Uploaded",
				description: "Your logo has been uploaded successfully.",
				variant: "default",
			});
		} else {
			console.error("Failed to upload the file.");
		}
		setUploadingImage(false);
	};

	const handleTeamUpdateFileChange = async (
		e: React.ChangeEvent<HTMLInputElement>,
		idx: number
	) => {
		setTeamMembers((prev) =>
			prev.map((member, i) =>
				i === idx ? { ...member, loading: true } : member
			)
		);
		const file = e.target.files?.[0];
		if (!file) return;

		const uploadedUrl = await uploadPhoto(file);

		if (uploadedUrl) {
			setTeamMembers((prev) =>
				prev.map((member, i) =>
					i === idx ? { ...member, image: uploadedUrl } : member
				)
			);
			toast({
				title: "File Uploaded",
				description:
					"Your team member's image has been uploaded successfully.",
				variant: "default",
			});
		} else {
			console.error("Failed to upload the file.");
		}
		setTeamMembers((prev) =>
			prev.map((member, i) =>
				i === idx ? { ...member, loading: false } : member
			)
		);
	};

	const handleTeamFormFileChange = async (
		e: React.ChangeEvent<HTMLInputElement>
	) => {
		setTeamForm((prev) => ({ ...prev, loading: true }));
		const file = e.target.files?.[0];
		if (!file) return;

		const uploadedUrl = await uploadPhoto(file);

		if (uploadedUrl) {
			setTeamForm((prev) => ({ ...prev, image: uploadedUrl }));
			toast({
				title: "File Uploaded",
				description:
					"Your team member's image has been uploaded successfully.",
				variant: "default",
			});
		} else {
			console.error("Failed to upload the file.");
		}
		setTeamForm((prev) => ({ ...prev, loading: false }));
	};

	useEffect(() => {
		if (status === "unauthenticated") {
			toast({
				title: "Unauthorized",
				description: "You need to be logged in to access this page.",
				variant: "destructive",
			});
			router.push("/auth/login");
			return;
		}

		if (status === "authenticated") {
			fetch("/api/company")
				.then((res) => res.json())
				.then((data) => {
					if (data.error) {
						toast({
							title: "Error",
							description: data.error,
							variant: "destructive",
						});
					} else {
						setCompanyName(data.companyName);
						setImage(data.image || "");
						setForm({
							founded: data.company?.founded || "",
							website: data.company?.website || "",
							contactEmail: data.company?.contactEmail || "",
							location: data.company?.location || "",
							industry: data.company?.industry || "",
							fundingStage: data.company?.fundingStage || "",
							tagline: data.company?.tagline || "",
							about: data.company?.about || "",
							assetUnderManagement:
								data.company?.assetUnderManagement || 0,
						});
						setTeamMembers(data.team || []);

						// Set investment thesis data
						if (data.investmentThesis) {
							setInvestmentThesis({
								philosophy:
									data.investmentThesis.philosophy || "",
								lookingFor: data.investmentThesis.lookingFor
									?.length
									? data.investmentThesis.lookingFor
									: ["", "", "", ""],
								helpProvided: data.investmentThesis.helpProvided
									?.length
									? data.investmentThesis.helpProvided
									: ["", "", "", ""],
								focusAreas: data.investmentThesis.focusAreas
									?.length
									? data.investmentThesis.focusAreas
									: ["", "", "", ""],
								stage:
									data.investmentThesis.stage ||
									"seed-series-a",
								checkSizeMin:
									data.investmentThesis.checkSizeMin || 0,
								checkSizeMax:
									data.investmentThesis.checkSizeMax || 0,
								geographicFocus: data.investmentThesis
									.geographicFocus?.length
									? data.investmentThesis.geographicFocus
									: ["", ""],
							});
						}

						// Set portfolio companies data
						if (data.portfolioCompanies?.length) {
							setPortfolioCompanies(data.portfolioCompanies);
						}

						// Set performance metrics
						if (data.performanceMetrics) {
							setPerformanceMetrics({
								moic: data.performanceMetrics.moic || 0,
								irr: data.performanceMetrics.irr || 0,
								exits: data.performanceMetrics.exits || 0,
							});
						}
					}
					setFetching(false);
				})
				.catch((error) => {
					console.error("Error fetching user data:", error);
					toast({
						title: "Error",
						description: "Failed to fetch user data.",
						variant: "destructive",
					});
					setFetching(false);
				});
		}
	}, [status, session]);

	const handleSave = async () => {
		setSaving(true);
		const body: any = {};
		body.companyName = companyName;
		body.image = image;
		body.form = form;
		if (
			teamMembers.some(
				(member) =>
					!member.name || !member.role || !member.bio || !member.image
			)
		) {
			toast({
				title: "Incomplete Fields",
				description:
					"Please ensure all team member fields are filled out.",
				variant: "destructive",
			});
			setSaving(false);
			return;
		}

		body.teams = teamMembers.map((member) => ({
			name: member.name,
			role: member.role,
			bio: member.bio,
			image: member.image,
		}));

		// Add investment thesis data
		body.investmentThesis = {
			philosophy: investmentThesis.philosophy,
			lookingFor: investmentThesis.lookingFor.filter(
				(item) => item.trim() !== ""
			),
			helpProvided: investmentThesis.helpProvided.filter(
				(item) => item.trim() !== ""
			),
			focusAreas: investmentThesis.focusAreas.filter(
				(item) => item.trim() !== ""
			),
			stage: investmentThesis.stage,
			checkSizeMin: investmentThesis.checkSizeMin,
			checkSizeMax: investmentThesis.checkSizeMax,
			geographicFocus: investmentThesis.geographicFocus.filter(
				(item) => item.trim() !== ""
			),
		};

		// Add portfolio companies data
		body.portfolioCompanies = portfolioCompanies.filter(
			(company) => company.name?.trim() !== ""
		);

		// Add performance metrics
		body.performanceMetrics = performanceMetrics;

		const response = await fetch("/api/company", {
			method: "PUT",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(body),
		});
		const data = await response.json();
		if (data.error) {
			toast({
				title: "Error",
				description: data.error,
				variant: "destructive",
			});
		} else {
			toast({
				title: "Success",
				description: "Profile updated successfully.",
				variant: "default",
			});
			// Redirect to the investor profile page
			// if (session && session.user && session.user.id) {
			// 	router.push(`/profile/investor/${session.user.id}`);
			// }
		}

		setSaving(false);
	};

	if (status === "loading" || fetching) {
		return (
			<div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
				<ClipLoader size={48} color="#4f46e5" />
			</div>
		);
	}

	return (
		<div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-900">
			<main className="flex-1 pt-16 p-4 md:p-6">
				<div className="container mx-auto max-w-5xl">
					<div className="mb-8 mt-16 flex flex-col justify-between gap-4 md:flex-row md:items-center">
						<div>
							<h1 className="text-3xl font-bold tracking-tight">
								Edit Profile
							</h1>
							<p className="text-slate-600 dark:text-slate-400">
								Update your investor profile information
							</p>
						</div>
						<div className="flex gap-4">
							<Button
								variant="outline"
								asChild
								onClick={() => router.back()}
							>
								<div className="cursor-pointer">Cancel</div>
							</Button>
							<Button onClick={handleSave} disabled={saving}>
								{saving ? "Saving..." : "Save Changes"}
								{!saving && <Save className="ml-2 h-4 w-4" />}
							</Button>
						</div>
					</div>

					<Tabs defaultValue="basic" className="space-y-6">
						<TabsList className="grid w-full grid-cols-4">
							<TabsTrigger value="basic">Basic Info</TabsTrigger>
							<TabsTrigger value="team">Team</TabsTrigger>
							<TabsTrigger value="thesis">
								Investment Thesis
							</TabsTrigger>
							<TabsTrigger value="portfolio">
								Portfolio
							</TabsTrigger>
						</TabsList>

						<TabsContent value="basic">
							<Card>
								<CardHeader>
									<CardTitle>Basic Information</CardTitle>
									<CardDescription>
										Update your firm's basic details
									</CardDescription>
								</CardHeader>
								<CardContent className="space-y-6">
									<div className="space-y-4">
										<div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed border-slate-300 p-6 dark:border-slate-700">
											<div className="h-32 w-32 overflow-hidden rounded-xl border-4 border-white bg-white shadow-md dark:border-slate-800 dark:bg-slate-800 flex items-center justify-center">
												{uploadingImage ? (
													<ClipLoader
														size={32}
														color="#4f46e5"
													/>
												) : (
													<img
														src={
															image ||
															"/placeholder.svg?height=128&width=128&text=TN"
														}
														alt="TechNova Logo"
														className="h-full w-full object-cover"
													/>
												)}
											</div>
											<Button
												variant="outline"
												className="gap-2"
												onClick={() =>
													document
														.getElementById(
															"logo-upload"
														)
														?.click()
												}
											>
												<Upload className="h-4 w-4" />
												Upload Logo
											</Button>
											<input
												id="logo-upload"
												type="file"
												accept="image/*"
												className="hidden"
												onChange={handleFileChange}
												title="Upload Logo"
											/>
											<p className="text-xs text-slate-500 dark:text-slate-400">
												Recommended: Square image, at
												least 300x300px
											</p>
										</div>

										<div className="grid gap-4 md:grid-cols-2">
											<div className="space-y-2">
												<Label htmlFor="firm-name">
													Firm Name
												</Label>
												<div className="relative">
													<Building className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
													<Input
														id="firm-name"
														className="pl-9"
														placeholder="Enter your company name"
														value={companyName}
														onChange={(e) =>
															setCompanyName(
																e.target.value
															)
														}
													/>
												</div>
											</div>

											<div className="space-y-2">
												<Label htmlFor="founded">
													Founded
												</Label>
												<Input
													id="founded"
													type="number"
													placeholder="Enter year founded"
													value={form.founded}
													onChange={(e) =>
														setForm({
															...form,
															founded:
																e.target.value,
														})
													}
												/>
											</div>

											<div className="space-y-2">
												<Label htmlFor="website">
													Website
												</Label>
												<div className="relative">
													<Globe className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
													<Input
														id="website"
														className="pl-9"
														placeholder="https://www.yourcompany.com"
														value={form.website}
														onChange={(e) =>
															setForm({
																...form,
																website:
																	e.target
																		.value,
															})
														}
													/>
												</div>
											</div>

											<div className="space-y-2">
												<Label htmlFor="email">
													Contact Email
												</Label>
												<div className="relative">
													<Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
													<Input
														id="email"
														className="pl-9"
														placeholder="Enter your contact email"
														value={
															form.contactEmail
														}
														onChange={(e) =>
															setForm({
																...form,
																contactEmail:
																	e.target
																		.value,
															})
														}
													/>
												</div>
											</div>

											<div className="space-y-2">
												<Label htmlFor="location">
													Location
												</Label>
												<div className="relative">
													<MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
													<Input
														id="location"
														className="pl-9"
														placeholder="Enter your company location"
														value={form.location}
														onChange={(e) =>
															setForm({
																...form,
																location:
																	e.target
																		.value,
															})
														}
													/>
												</div>
											</div>

											<div className="space-y-2 md:col-span-2">
												<Label htmlFor="aum">
													Assets Under Management
												</Label>
												<div className="relative">
													<span className="absolute left-3 top-3 text-slate-400">
														$
													</span>
													<Input
														id="aum"
														className="pl-7"
														placeholder="Enter AUM"
														type="number"
														value={
															form.assetUnderManagement
														}
														onChange={(e) =>
															setForm({
																...form,
																assetUnderManagement:
																	Number(
																		e.target
																			.value
																	),
															})
														}
													/>
												</div>
											</div>

											<div className="space-y-2 md:col-span-2">
												<Label htmlFor="tagline">
													Tagline
												</Label>
												<Input
													id="tagline"
													placeholder="Enter a short tagline for your company"
													value={form.tagline}
													onChange={(e) =>
														setForm({
															...form,
															tagline:
																e.target.value,
														})
													}
												/>
											</div>

											<div className="space-y-2 md:col-span-2">
												<Label htmlFor="about">
													About
												</Label>
												<Textarea
													id="about"
													rows={5}
													placeholder="Describe your company and what you do"
													value={form.about}
													onChange={(e) =>
														setForm({
															...form,
															about: e.target
																.value,
														})
													}
												/>
											</div>
										</div>
									</div>
								</CardContent>
							</Card>
						</TabsContent>

						<TabsContent value="team">
							<Card>
								<CardHeader>
									<CardTitle>Team Members</CardTitle>
									<CardDescription>
										Add your investment team
									</CardDescription>
								</CardHeader>
								<CardContent>
									<div className="space-y-6">
										{teamMembers.map((member, idx) => (
											<div
												key={idx}
												className="rounded-lg border border-slate-200 p-4 dark:border-slate-700"
											>
												<div className="flex flex-col gap-4 md:flex-row md:items-center">
													<div className="flex items-center gap-4">
														<div className="h-16 w-16 overflow-hidden rounded-full relative">
															{member.loading ? (
																<div className="flex items-center justify-center h-full w-full bg-gray-100 dark:bg-gray-800">
																	<ClipLoader
																		size={
																			24
																		}
																		color="#4f46e5"
																	/>
																</div>
															) : (
																<img
																	src={
																		member.image ||
																		"/placeholder.svg?height=64&width=64&text=TN"
																	}
																	alt={
																		member.name ||
																		"Team Member"
																	}
																	className="h-full w-full object-cover"
																/>
															)}
															<input
																type="file"
																accept="image/*"
																className="absolute inset-0 opacity-0 cursor-pointer"
																onChange={(e) =>
																	handleTeamUpdateFileChange(
																		e,
																		idx
																	)
																}
																title="Upload Team Member Image"
															/>
														</div>
														<div>
															<Input
																className="mb-1 border-none bg-transparent p-0 text-lg font-semibold shadow-none focus-visible:ring-0"
																placeholder="Team member name"
																value={
																	member.name
																}
																onChange={(e) =>
																	setTeamMembers(
																		(
																			prev
																		) =>
																			prev.map(
																				(
																					m,
																					i
																				) =>
																					i ===
																					idx
																						? {
																								...m,
																								name: e
																									.target
																									.value,
																						  }
																						: m
																			)
																	)
																}
															/>
															<Select
																defaultValue="ceo"
																onValueChange={(
																	value
																) =>
																	setTeamMembers(
																		(
																			prev
																		) =>
																			prev.map(
																				(
																					m,
																					i
																				) =>
																					i ===
																					idx
																						? {
																								...m,
																								role: value,
																						  }
																						: m
																			)
																	)
																}
															>
																<SelectTrigger className="border-none bg-transparent p-0 shadow-none focus:ring-0 [&>span]:text-primary [&>span]:p-0">
																	<SelectValue placeholder="Select role" />
																</SelectTrigger>
																<SelectContent>
																	<SelectItem value="ceo">
																		CEO &
																		Co-Founder
																	</SelectItem>
																	<SelectItem value="cto">
																		CTO &
																		Co-Founder
																	</SelectItem>
																	<SelectItem value="coo">
																		COO
																	</SelectItem>
																	<SelectItem value="data-scientist">
																		Chief
																		Data
																		Scientist
																	</SelectItem>
																	<SelectItem value="vp-eng">
																		VP of
																		Engineering
																	</SelectItem>
																</SelectContent>
															</Select>
														</div>
													</div>
													<div className="flex-1 md:ml-4">
														<Textarea
															className="min-h-[80px] resize-none"
															placeholder="Team member bio"
															value={member.bio}
															onChange={(e) =>
																setTeamMembers(
																	(prev) =>
																		prev.map(
																			(
																				m,
																				i
																			) =>
																				i ===
																				idx
																					? {
																							...m,
																							bio: e
																								.target
																								.value,
																					  }
																					: m
																		)
																)
															}
														/>
													</div>
													<Button
														variant="ghost"
														size="sm"
														className="self-start text-slate-500 hover:text-destructive"
														onClick={() =>
															setTeamMembers(
																(prev) =>
																	prev.filter(
																		(
																			_,
																			i
																		) =>
																			i !==
																			idx
																	)
															)
														}
													>
														Remove
													</Button>
												</div>
											</div>
										))}

										<div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
											<div className="flex flex-col gap-4 md:flex-row md:items-center">
												<div className="flex items-center gap-4">
													<div className="h-16 w-16 overflow-hidden rounded-full relative">
														{teamForm.loading ? (
															<div className="flex items-center justify-center h-full w-full bg-gray-100 dark:bg-gray-800">
																<ClipLoader
																	size={24}
																	color="#4f46e5"
																/>
															</div>
														) : (
															<img
																src={
																	teamForm.image ||
																	"/placeholder.svg?height=64&width=64&text=TN"
																}
																alt={
																	teamForm.name ||
																	"New Team Member"
																}
																className="h-full w-full object-cover"
															/>
														)}
														<input
															type="file"
															accept="image/*"
															className="absolute inset-0 opacity-0 cursor-pointer"
															onChange={
																handleTeamFormFileChange
															}
															title="Upload Team Member Image"
														/>
													</div>
													<div>
														<Input
															className="mb-1 border-none bg-transparent p-0 text-lg font-semibold shadow-none focus-visible:ring-0"
															placeholder="Team member name"
															value={
																teamForm.name
															}
															onChange={(e) =>
																setTeamForm(
																	(prev) => ({
																		...prev,
																		name: e
																			.target
																			.value,
																	})
																)
															}
														/>
														<Select
															defaultValue=""
															onValueChange={(
																value
															) =>
																setTeamForm(
																	(prev) => ({
																		...prev,
																		role: value,
																	})
																)
															}
														>
															<SelectTrigger className="border-none bg-transparent p-0 shadow-none focus:ring-0 [&>span]:text-primary [&>span]:p-0">
																<SelectValue placeholder="Select role" />
															</SelectTrigger>
															<SelectContent>
																<SelectItem value="ceo">
																	CEO &
																	Co-Founder
																</SelectItem>
																<SelectItem value="cto">
																	CTO &
																	Co-Founder
																</SelectItem>
																<SelectItem value="coo">
																	COO
																</SelectItem>
																<SelectItem value="data-scientist">
																	Chief Data
																	Scientist
																</SelectItem>
																<SelectItem value="vp-eng">
																	VP of
																	Engineering
																</SelectItem>
															</SelectContent>
														</Select>
													</div>
												</div>
												<div className="flex-1 md:ml-4">
													<Textarea
														className="min-h-[80px] resize-none"
														placeholder="Team member bio"
														value={teamForm.bio}
														onChange={(e) =>
															setTeamForm(
																(prev) => ({
																	...prev,
																	bio: e
																		.target
																		.value,
																})
															)
														}
													/>
												</div>
												<Button
													variant="outline"
													size="sm"
													onClick={() => {
														if (
															!teamForm.name ||
															!teamForm.role ||
															!teamForm.bio
														) {
															toast({
																title: "Incomplete Fields",
																description:
																	"Please fill out all fields before adding a team member.",
																variant:
																	"destructive",
															});
															return;
														}
														setTeamMembers(
															(prev) => [
																...prev,
																teamForm,
															]
														);
														setTeamForm({
															name: "",
															role: "",
															bio: "",
															image: "",
															loading: false,
														});
													}}
												>
													Add Team Member
												</Button>
											</div>
										</div>
									</div>
								</CardContent>
							</Card>
						</TabsContent>

						<TabsContent value="thesis">
							<Card>
								<CardHeader>
									<CardTitle>Investment Thesis</CardTitle>
									<CardDescription>
										Define your investment approach and
										criteria
									</CardDescription>
								</CardHeader>
								<CardContent className="space-y-6">
									<div className="space-y-4">
										<div className="space-y-2">
											<Label htmlFor="thesis">
												Investment Philosophy
											</Label>
											<Textarea
												id="thesis"
												rows={5}
												value={
													investmentThesis.philosophy
												}
												onChange={(e) =>
													setInvestmentThesis({
														...investmentThesis,
														philosophy:
															e.target.value,
													})
												}
												placeholder="Describe your overall investment philosophy and approach"
											/>
										</div>

										<div className="grid gap-4 md:grid-cols-2">
											<div className="space-y-2">
												<Label>What We Look For</Label>
												<div className="space-y-3">
													{investmentThesis.lookingFor.map(
														(item, idx) => (
															<div
																key={idx}
																className="flex items-center gap-2"
															>
																<Input
																	value={item}
																	onChange={(
																		e
																	) => {
																		const newItems =
																			[
																				...investmentThesis.lookingFor,
																			];
																		newItems[
																			idx
																		] =
																			e.target.value;
																		setInvestmentThesis(
																			{
																				...investmentThesis,
																				lookingFor:
																					newItems,
																			}
																		);
																	}}
																	placeholder={`Item ${
																		idx + 1
																	}`}
																/>
																{idx > 0 && (
																	<Button
																		variant="ghost"
																		size="sm"
																		className="text-slate-500 hover:text-destructive"
																		onClick={() => {
																			const newItems =
																				investmentThesis.lookingFor.filter(
																					(
																						_,
																						i
																					) =>
																						i !==
																						idx
																				);
																			setInvestmentThesis(
																				{
																					...investmentThesis,
																					lookingFor:
																						newItems,
																				}
																			);
																		}}
																	>
																		Remove
																	</Button>
																)}
															</div>
														)
													)}
													<Button
														variant="outline"
														size="sm"
														onClick={() => {
															setInvestmentThesis(
																{
																	...investmentThesis,
																	lookingFor:
																		[
																			...investmentThesis.lookingFor,
																			"",
																		],
																}
															);
														}}
													>
														Add Item
													</Button>
												</div>
											</div>

											<div className="space-y-2">
												<Label>How We Help</Label>
												<div className="space-y-3">
													{investmentThesis.helpProvided.map(
														(item, idx) => (
															<div
																key={idx}
																className="flex items-center gap-2"
															>
																<Input
																	value={item}
																	onChange={(
																		e
																	) => {
																		const newItems =
																			[
																				...investmentThesis.helpProvided,
																			];
																		newItems[
																			idx
																		] =
																			e.target.value;
																		setInvestmentThesis(
																			{
																				...investmentThesis,
																				helpProvided:
																					newItems,
																			}
																		);
																	}}
																	placeholder={`Item ${
																		idx + 1
																	}`}
																/>
																{idx > 0 && (
																	<Button
																		variant="ghost"
																		size="sm"
																		className="text-slate-500 hover:text-destructive"
																		onClick={() => {
																			const newItems =
																				investmentThesis.helpProvided.filter(
																					(
																						_,
																						i
																					) =>
																						i !==
																						idx
																				);
																			setInvestmentThesis(
																				{
																					...investmentThesis,
																					helpProvided:
																						newItems,
																				}
																			);
																		}}
																	>
																		Remove
																	</Button>
																)}
															</div>
														)
													)}
													<Button
														variant="outline"
														size="sm"
														onClick={() => {
															setInvestmentThesis(
																{
																	...investmentThesis,
																	helpProvided:
																		[
																			...investmentThesis.helpProvided,
																			"",
																		],
																}
															);
														}}
													>
														Add Item
													</Button>
												</div>
											</div>
										</div>

										<div className="space-y-2">
											<Label>
												Investment Focus Areas
											</Label>
											<div className="space-y-3">
												{investmentThesis.focusAreas.map(
													(area, idx) => (
														<div
															key={idx}
															className="flex items-center gap-2"
														>
															<Input
																value={area}
																onChange={(
																	e
																) => {
																	const newAreas =
																		[
																			...investmentThesis.focusAreas,
																		];
																	newAreas[
																		idx
																	] =
																		e.target.value;
																	setInvestmentThesis(
																		{
																			...investmentThesis,
																			focusAreas:
																				newAreas,
																		}
																	);
																}}
																placeholder={`Focus area ${
																	idx + 1
																}`}
															/>
															{idx > 0 && (
																<Button
																	variant="ghost"
																	size="sm"
																	className="text-slate-500 hover:text-destructive"
																	onClick={() => {
																		const newAreas =
																			investmentThesis.focusAreas.filter(
																				(
																					_,
																					i
																				) =>
																					i !==
																					idx
																			);
																		setInvestmentThesis(
																			{
																				...investmentThesis,
																				focusAreas:
																					newAreas,
																			}
																		);
																	}}
																>
																	Remove
																</Button>
															)}
														</div>
													)
												)}
												<Button
													variant="outline"
													size="sm"
													onClick={() => {
														setInvestmentThesis({
															...investmentThesis,
															focusAreas: [
																...investmentThesis.focusAreas,
																"",
															],
														});
													}}
												>
													Add Focus Area
												</Button>
											</div>
										</div>

										<div className="grid gap-4 md:grid-cols-3">
											<div className="space-y-2">
												<Label htmlFor="stage">
													Investment Stage
												</Label>
												<Select
													value={
														investmentThesis.stage
													}
													onValueChange={(value) =>
														setInvestmentThesis({
															...investmentThesis,
															stage: value,
														})
													}
												>
													<SelectTrigger>
														<SelectValue placeholder="Select stage" />
													</SelectTrigger>
													<SelectContent>
														<SelectItem value="pre-seed">
															Pre-seed only
														</SelectItem>
														<SelectItem value="seed">
															Seed only
														</SelectItem>
														<SelectItem value="seed-series-a">
															Seed to Series A
														</SelectItem>
														<SelectItem value="series-a">
															Series A only
														</SelectItem>
														<SelectItem value="series-a-b">
															Series A to B
														</SelectItem>
														<SelectItem value="growth">
															Growth stage
														</SelectItem>
													</SelectContent>
												</Select>
											</div>

											<div className="space-y-2">
												<Label htmlFor="check-min">
													Minimum Check Size
												</Label>
												<div className="relative">
													<span className="absolute left-3 top-3 text-slate-400">
														$
													</span>
													<Input
														id="check-min"
														className="pl-7"
														type="number"
														value={
															investmentThesis.checkSizeMin ||
															""
														}
														onChange={(e) =>
															setInvestmentThesis(
																{
																	...investmentThesis,
																	checkSizeMin:
																		e.target
																			.value
																			? Number(
																					e
																						.target
																						.value
																			  )
																			: 0,
																}
															)
														}
														placeholder="Enter minimum check size"
													/>
												</div>
											</div>

											<div className="space-y-2">
												<Label htmlFor="check-max">
													Maximum Check Size
												</Label>
												<div className="relative">
													<span className="absolute left-3 top-3 text-slate-400">
														$
													</span>
													<Input
														id="check-max"
														className="pl-7"
														type="number"
														value={
															investmentThesis.checkSizeMax ||
															""
														}
														onChange={(e) =>
															setInvestmentThesis(
																{
																	...investmentThesis,
																	checkSizeMax:
																		e.target
																			.value
																			? Number(
																					e
																						.target
																						.value
																			  )
																			: 0,
																}
															)
														}
														placeholder="Enter maximum check size"
													/>
												</div>
											</div>

											<div className="space-y-2 md:col-span-3">
												<Label>Geographic Focus</Label>
												<div className="space-y-3">
													{investmentThesis.geographicFocus.map(
														(item, idx) => (
															<div
																key={idx}
																className="flex items-center gap-2"
															>
																<Input
																	value={item}
																	onChange={(
																		e
																	) => {
																		const newItems =
																			[
																				...investmentThesis.geographicFocus,
																			];
																		newItems[
																			idx
																		] =
																			e.target.value;
																		setInvestmentThesis(
																			{
																				...investmentThesis,
																				geographicFocus:
																					newItems,
																			}
																		);
																	}}
																	placeholder={`Region ${
																		idx + 1
																	} (e.g., North America, Europe)`}
																/>
																{idx > 0 && (
																	<Button
																		variant="ghost"
																		size="sm"
																		className="text-slate-500 hover:text-destructive"
																		onClick={() => {
																			const newItems =
																				investmentThesis.geographicFocus.filter(
																					(
																						_,
																						i
																					) =>
																						i !==
																						idx
																				);
																			setInvestmentThesis(
																				{
																					...investmentThesis,
																					geographicFocus:
																						newItems,
																				}
																			);
																		}}
																	>
																		Remove
																	</Button>
																)}
															</div>
														)
													)}
													<Button
														variant="outline"
														size="sm"
														onClick={() => {
															setInvestmentThesis(
																{
																	...investmentThesis,
																	geographicFocus:
																		[
																			...investmentThesis.geographicFocus,
																			"",
																		],
																}
															);
														}}
													>
														Add Region
													</Button>
												</div>
											</div>
										</div>
									</div>
								</CardContent>
							</Card>
						</TabsContent>

						<TabsContent value="portfolio">
							<Card>
								<CardHeader>
									<CardTitle>Portfolio Companies</CardTitle>
									<CardDescription>
										Add your portfolio companies and
										investments
									</CardDescription>
								</CardHeader>
								<CardContent className="space-y-6">
									<div className="space-y-4">
										<div className="grid gap-4 md:grid-cols-3">
											{portfolioCompanies.map(
												(company, idx) => (
													<div
														key={idx}
														className="rounded-lg border border-slate-200 p-4 dark:border-slate-700"
													>
														<div className="mb-3 flex items-center justify-between">
															<div className="h-12 w-12 overflow-hidden rounded-lg">
																<img
																	src={
																		company.image ||
																		`/placeholder.svg?height=48&width=48&text=${
																			company.name?.substring(
																				0,
																				2
																			) ||
																			"CO"
																		}`
																	}
																	alt={`Company ${company.name}`}
																	className="h-full w-full object-cover"
																/>
															</div>
															<Button
																variant="ghost"
																size="sm"
																className="text-slate-500 hover:text-destructive"
																onClick={() => {
																	setPortfolioCompanies(
																		portfolioCompanies.filter(
																			(
																				_,
																				i
																			) =>
																				i !==
																				idx
																		)
																	);
																}}
															>
																Remove
															</Button>
														</div>
														<div className="space-y-2">
															<Input
																className="border-none bg-transparent p-0 text-base font-semibold shadow-none focus-visible:ring-0"
																value={
																	company.name
																}
																onChange={(
																	e
																) => {
																	const newCompanies =
																		[
																			...portfolioCompanies,
																		];
																	newCompanies[
																		idx
																	] = {
																		...newCompanies[
																			idx
																		],
																		name: e
																			.target
																			.value,
																	};
																	setPortfolioCompanies(
																		newCompanies
																	);
																}}
																placeholder="Company Name"
															/>
															<div className="grid grid-cols-2 gap-2">
																<div>
																	<Label className="text-xs">
																		Stage
																	</Label>
																	<Select
																		value={
																			company.stage
																		}
																		onValueChange={(
																			value
																		) => {
																			const newCompanies =
																				[
																					...portfolioCompanies,
																				];
																			newCompanies[
																				idx
																			] =
																				{
																					...newCompanies[
																						idx
																					],
																					stage: value,
																				};
																			setPortfolioCompanies(
																				newCompanies
																			);
																		}}
																	>
																		<SelectTrigger className="h-8 text-xs">
																			<SelectValue placeholder="Stage" />
																		</SelectTrigger>
																		<SelectContent>
																			<SelectItem value="pre-seed">
																				Pre-seed
																			</SelectItem>
																			<SelectItem value="seed">
																				Seed
																			</SelectItem>
																			<SelectItem value="series-a">
																				Series
																				A
																			</SelectItem>
																			<SelectItem value="series-b">
																				Series
																				B
																			</SelectItem>
																			<SelectItem value="series-c">
																				Series
																				C+
																			</SelectItem>
																		</SelectContent>
																	</Select>
																</div>
																<div>
																	<Label className="text-xs">
																		Year
																	</Label>
																	<Input
																		className="h-8 text-xs"
																		type="number"
																		value={
																			company.year
																		}
																		onChange={(
																			e
																		) => {
																			const newCompanies =
																				[
																					...portfolioCompanies,
																				];
																			newCompanies[
																				idx
																			] =
																				{
																					...newCompanies[
																						idx
																					],
																					year: e
																						.target
																						.value
																						? Number(
																								e
																									.target
																									.value
																						  )
																						: new Date().getFullYear(),
																				};
																			setPortfolioCompanies(
																				newCompanies
																			);
																		}}
																		placeholder="Investment Year"
																	/>
																</div>
															</div>
															<div>
																<Label className="text-xs">
																	Industry
																</Label>
																<Input
																	className="h-8 text-xs"
																	value={
																		company.industry
																	}
																	onChange={(
																		e
																	) => {
																		const newCompanies =
																			[
																				...portfolioCompanies,
																			];
																		newCompanies[
																			idx
																		] = {
																			...newCompanies[
																				idx
																			],
																			industry:
																				e
																					.target
																					.value,
																		};
																		setPortfolioCompanies(
																			newCompanies
																		);
																	}}
																	placeholder="Industry (e.g. AI & ML, SaaS, Fintech)"
																/>
															</div>
															<Textarea
																className="h-16 text-xs"
																placeholder="Brief description"
																value={
																	company.description
																}
																onChange={(
																	e
																) => {
																	const newCompanies =
																		[
																			...portfolioCompanies,
																		];
																	newCompanies[
																		idx
																	] = {
																		...newCompanies[
																			idx
																		],
																		description:
																			e
																				.target
																				.value,
																	};
																	setPortfolioCompanies(
																		newCompanies
																	);
																}}
															/>
														</div>
													</div>
												)
											)}
										</div>

										<div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
											<div className="mb-3 flex items-center justify-between">
												<h3 className="font-semibold">
													Add New Portfolio Company
												</h3>
											</div>
											<div className="space-y-4">
												<div className="flex items-center gap-4">
													<div className="h-16 w-16 overflow-hidden rounded-lg relative">
														{newPortfolioCompany.loading ? (
															<div className="flex items-center justify-center h-full w-full bg-gray-100 dark:bg-gray-800">
																<ClipLoader
																	size={24}
																	color="#4f46e5"
																/>
															</div>
														) : (
															<img
																src={
																	newPortfolioCompany.image ||
																	"/placeholder.svg?height=64&width=64&text=CO"
																}
																alt="Company logo"
																className="h-full w-full object-cover"
															/>
														)}
													</div>
													<Button
														variant="outline"
														className="gap-2"
														onClick={() =>
															document
																.getElementById(
																	"company-logo-upload"
																)
																?.click()
														}
													>
														<Upload className="h-4 w-4" />
														Upload Logo
													</Button>
													<input
														id="company-logo-upload"
														type="file"
														accept="image/*"
														className="hidden"
														onChange={async (e) => {
															if (
																e.target
																	.files &&
																e.target
																	.files[0]
															) {
																setNewPortfolioCompany(
																	{
																		...newPortfolioCompany,
																		loading:
																			true,
																	}
																);

																try {
																	const imageUrl =
																		await uploadPhoto(
																			e
																				.target
																				.files[0]
																		);
																	setNewPortfolioCompany(
																		{
																			...newPortfolioCompany,
																			image: imageUrl || "",
																			loading:
																				false,
																		}
																	);
																} catch (error) {
																	console.error(
																		"Error uploading image:",
																		error
																	);
																	setNewPortfolioCompany(
																		{
																			...newPortfolioCompany,
																			loading:
																				false,
																		}
																	);
																	toast({
																		title: "Upload Failed",
																		description:
																			"Failed to upload company logo.",
																		variant:
																			"destructive",
																	});
																}
															}
														}}
														title="Upload Company Logo"
													/>
												</div>

												<div className="grid gap-4 md:grid-cols-2">
													<div className="space-y-2">
														<Label>
															Company Name
														</Label>
														<Input
															placeholder="Enter company name"
															value={
																newPortfolioCompany.name
															}
															onChange={(e) =>
																setNewPortfolioCompany(
																	{
																		...newPortfolioCompany,
																		name: e
																			.target
																			.value,
																	}
																)
															}
														/>
													</div>
													<div className="grid grid-cols-2 gap-2">
														<div className="space-y-2">
															<Label>Stage</Label>
															<Select
																value={
																	newPortfolioCompany.stage
																}
																onValueChange={(
																	value
																) =>
																	setNewPortfolioCompany(
																		{
																			...newPortfolioCompany,
																			stage: value,
																		}
																	)
																}
															>
																<SelectTrigger>
																	<SelectValue placeholder="Select stage" />
																</SelectTrigger>
																<SelectContent>
																	<SelectItem value="pre-seed">
																		Pre-seed
																	</SelectItem>
																	<SelectItem value="seed">
																		Seed
																	</SelectItem>
																	<SelectItem value="series-a">
																		Series A
																	</SelectItem>
																	<SelectItem value="series-b">
																		Series B
																	</SelectItem>
																	<SelectItem value="series-c">
																		Series
																		C+
																	</SelectItem>
																</SelectContent>
															</Select>
														</div>
														<div className="space-y-2">
															<Label>Year</Label>
															<Input
																type="number"
																value={
																	newPortfolioCompany.year
																}
																onChange={(e) =>
																	setNewPortfolioCompany(
																		{
																			...newPortfolioCompany,
																			year: e
																				.target
																				.value
																				? Number(
																						e
																							.target
																							.value
																				  )
																				: new Date().getFullYear(),
																		}
																	)
																}
																placeholder="Investment year"
															/>
														</div>
													</div>
												</div>

												<div className="space-y-2">
													<Label>Industry</Label>
													<Input
														placeholder="e.g., SaaS, AI/ML, Fintech, Healthcare"
														value={
															newPortfolioCompany.industry
														}
														onChange={(e) =>
															setNewPortfolioCompany(
																{
																	...newPortfolioCompany,
																	industry:
																		e.target
																			.value,
																}
															)
														}
													/>
												</div>

												<div className="space-y-2">
													<Label>Description</Label>
													<Textarea
														placeholder="Brief description of the company and your investment"
														value={
															newPortfolioCompany.description
														}
														onChange={(e) =>
															setNewPortfolioCompany(
																{
																	...newPortfolioCompany,
																	description:
																		e.target
																			.value,
																}
															)
														}
													/>
												</div>

												<Button
													className="w-full"
													onClick={() => {
														if (
															newPortfolioCompany.name.trim() ===
															""
														) {
															toast({
																title: "Missing Information",
																description:
																	"Company name is required.",
																variant:
																	"destructive",
															});
															return;
														}

														setPortfolioCompanies([
															...portfolioCompanies,
															{
																name: newPortfolioCompany.name,
																image: newPortfolioCompany.image,
																stage: newPortfolioCompany.stage,
																year: newPortfolioCompany.year,
																industry:
																	newPortfolioCompany.industry,
																description:
																	newPortfolioCompany.description,
															},
														]);

														// Reset form
														setNewPortfolioCompany({
															name: "",
															image: "",
															stage: "seed",
															year: new Date().getFullYear(),
															industry: "",
															description: "",
															loading: false,
														});
													}}
												>
													Add Portfolio Company
												</Button>
											</div>
										</div>

										<div className="space-y-2">
											<Label>Performance Metrics</Label>
											<div className="grid gap-4 md:grid-cols-3">
												<div className="space-y-2">
													<Label htmlFor="moic">
														Average MOIC
													</Label>
													<Input
														id="moic"
														type="number"
														step="0.1"
														value={
															performanceMetrics.moic ||
															""
														}
														onChange={(e) =>
															setPerformanceMetrics(
																{
																	...performanceMetrics,
																	moic: e
																		.target
																		.value
																		? Number(
																				e
																					.target
																					.value
																		  )
																		: 0,
																}
															)
														}
														placeholder="e.g., 3.2"
													/>
												</div>
												<div className="space-y-2">
													<Label htmlFor="irr">
														IRR (%)
													</Label>
													<div className="relative">
														<Input
															id="irr"
															className="pr-7"
															type="number"
															step="0.1"
															value={
																performanceMetrics.irr ||
																""
															}
															onChange={(e) =>
																setPerformanceMetrics(
																	{
																		...performanceMetrics,
																		irr: e
																			.target
																			.value
																			? Number(
																					e
																						.target
																						.value
																			  )
																			: 0,
																	}
																)
															}
															placeholder="e.g., 28"
														/>
														<span className="absolute right-3 top-3 text-slate-400">
															%
														</span>
													</div>
												</div>
												<div className="space-y-2">
													<Label htmlFor="exits">
														Successful Exits
													</Label>
													<Input
														id="exits"
														type="number"
														value={
															performanceMetrics.exits ||
															""
														}
														onChange={(e) =>
															setPerformanceMetrics(
																{
																	...performanceMetrics,
																	exits: e
																		.target
																		.value
																		? Number(
																				e
																					.target
																					.value
																		  )
																		: 0,
																}
															)
														}
														placeholder="e.g., 12"
													/>
												</div>
											</div>
										</div>
									</div>
								</CardContent>
							</Card>
						</TabsContent>
					</Tabs>
				</div>
			</main>
		</div>
	);
}

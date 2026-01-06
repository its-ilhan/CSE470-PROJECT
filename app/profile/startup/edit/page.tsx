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
	Trash,
	Plus,
} from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { ClipLoader } from "react-spinners";
import { useSession } from "next-auth/react";
import { uploadPhoto } from "@/lib/uploadPhoto";
import { useRouter } from "next/navigation";

export default function StartupProfileEdit() {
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
	const [teamForm, setTeamForm] = useState({
		name: "",
		role: "",
		bio: "",
		image: "",
		loading: false,
	});

	// Product state
	const [product, setProduct] = useState({
		productName: "",
		productDescription: "",
		problem: "",
		solution: "",
		productScreenshots: [] as string[],
		keyFeatures: ["", "", ""],
	});
	const [uploadingScreenshot, setUploadingScreenshot] = useState<
		number | null
	>(null);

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
						});
						setTeamMembers(data.team || []);
						setProduct({
							productName: data.product?.productName || "",
							productDescription:
								data.product?.productDescription || "",
							problem: data.product?.problem || "",
							solution: data.product?.solution || "",
							productScreenshots:
								data.product?.productScreenshots || [],
							keyFeatures: data.product?.keyFeatures || [
								"",
								"",
								"",
							],
						});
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

		// Add product data to the request body
		if (product.productName || product.productDescription) {
			body.product = {
				productName: product.productName,
				productDescription: product.productDescription,
				problem: product.problem,
				solution: product.solution,
				productScreenshots: product.productScreenshots,
				keyFeatures: product.keyFeatures,
			};
		}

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
					<div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
						<div>
							<h1 className="text-3xl font-bold tracking-tight">
								Edit Profile
							</h1>
							<p className="text-slate-600 dark:text-slate-400">
								Update your startup profile information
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
						<TabsList className="grid w-full grid-cols-3">
							<TabsTrigger value="basic">Basic Info</TabsTrigger>
							<TabsTrigger value="team">Team</TabsTrigger>
							<TabsTrigger value="product">Product</TabsTrigger>
							{/* <TabsTrigger value="financials">
								Financials
							</TabsTrigger> */}
						</TabsList>

						<TabsContent value="basic">
							<Card>
								<CardHeader>
									<CardTitle>Basic Information</CardTitle>
									<CardDescription>
										Update your startup's basic details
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
												<Label htmlFor="company-name">
													Company Name
												</Label>
												<div className="relative">
													<Building className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
													<Input
														id="company-name"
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

											<div className="space-y-2 md:col-span-2">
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
												<Label htmlFor="industry">
													Industry
												</Label>
												<Select
													defaultValue="ai"
													onValueChange={(value) =>
														setForm({
															...form,
															industry: value,
														})
													}
												>
													<SelectTrigger>
														<SelectValue placeholder="Select industry" />
													</SelectTrigger>
													<SelectContent>
														<SelectItem value="ai">
															AI & Machine
															Learning
														</SelectItem>
														<SelectItem value="saas">
															SaaS
														</SelectItem>
														<SelectItem value="fintech">
															Fintech
														</SelectItem>
														<SelectItem value="healthcare">
															Healthcare
														</SelectItem>
														<SelectItem value="ecommerce">
															E-commerce
														</SelectItem>
													</SelectContent>
												</Select>
											</div>

											<div className="space-y-2 md:col-span-2">
												<Label htmlFor="stage">
													Funding Stage
												</Label>
												<Select
													defaultValue="series-a"
													onValueChange={(value) =>
														setForm({
															...form,
															fundingStage: value,
														})
													}
												>
													<SelectTrigger>
														<SelectValue placeholder="Select funding stage" />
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
															Series C+
														</SelectItem>
													</SelectContent>
												</Select>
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
										Add your leadership team and key
										personnel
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

						<TabsContent value="product">
							<Card>
								<CardHeader>
									<CardTitle>Product Information</CardTitle>
									<CardDescription>
										Showcase your product or service
									</CardDescription>
								</CardHeader>
								<CardContent className="space-y-6">
									<div className="space-y-4">
										<div className="space-y-2">
											<Label htmlFor="product-name">
												Product Name
											</Label>
											<Input
												id="product-name"
												placeholder="Enter your product name"
												value={product.productName}
												onChange={(e) =>
													setProduct({
														...product,
														productName:
															e.target.value,
													})
												}
											/>
										</div>

										<div className="space-y-2">
											<Label htmlFor="product-description">
												Product Description
											</Label>
											<Textarea
												id="product-description"
												rows={4}
												placeholder="Enter your product description"
												value={
													product.productDescription
												}
												onChange={(e) =>
													setProduct({
														...product,
														productDescription:
															e.target.value,
													})
												}
											/>
										</div>

										<div className="grid gap-4 md:grid-cols-2">
											<div className="space-y-2">
												<Label>Problem</Label>
												<Textarea
													rows={3}
													placeholder="Describe the problem your product solves"
													value={product.problem}
													onChange={(e) =>
														setProduct({
															...product,
															problem:
																e.target.value,
														})
													}
												/>
											</div>

											<div className="space-y-2">
												<Label>Solution</Label>
												<Textarea
													rows={3}
													placeholder="Describe the solution your product provides"
													value={product.solution}
													onChange={(e) =>
														setProduct({
															...product,
															solution:
																e.target.value,
														})
													}
												/>
											</div>
										</div>

										<div className="space-y-2">
											<Label>Product Screenshots</Label>
											<div className="grid gap-4 md:grid-cols-3">
												{product.productScreenshots.map(
													(screenshot, i) => (
														<div
															key={i}
															className="relative aspect-video overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700"
														>
															{uploadingScreenshot ===
															i ? (
																<div className="flex items-center justify-center h-full w-full bg-gray-100 dark:bg-gray-800">
																	<ClipLoader
																		size={
																			24
																		}
																		color="#4f46e5"
																	/>
																</div>
															) : (
																<>
																	<img
																		src={
																			screenshot ||
																			`/placeholder.svg?height=200&width=300&text=Screenshot+${
																				i +
																				1
																			}`
																		}
																		alt={`Screenshot ${
																			i +
																			1
																		}`}
																		className="h-full w-full object-cover"
																	/>
																	<Button
																		variant="destructive"
																		size="sm"
																		className="absolute top-2 right-2 opacity-80 hover:opacity-100"
																		onClick={() =>
																			setProduct(
																				(
																					prev
																				) => {
																					const newScreenshots =
																						prev.productScreenshots.filter(
																							(
																								_,
																								index
																							) =>
																								index !==
																								i
																						);
																					return {
																						...prev,
																						productScreenshots:
																							newScreenshots,
																					};
																				}
																			)
																		}
																	>
																		<Trash className="h-3 w-3" />
																	</Button>
																</>
															)}
															<input
																type="file"
																accept="image/*"
																className="absolute inset-0 opacity-0 cursor-pointer"
																onChange={async (
																	e
																) => {
																	setUploadingScreenshot(
																		i
																	);
																	const file =
																		e.target
																			.files?.[0];
																	if (!file)
																		return;

																	const uploadedUrl =
																		await uploadPhoto(
																			file
																		);

																	if (
																		uploadedUrl
																	) {
																		setProduct(
																			(
																				prev
																			) => {
																				const newScreenshots =
																					[
																						...prev.productScreenshots,
																					];
																				newScreenshots[
																					i
																				] =
																					uploadedUrl;
																				return {
																					...prev,
																					productScreenshots:
																						newScreenshots,
																				};
																			}
																		);
																		toast({
																			title: "File Uploaded",
																			description: `Screenshot ${
																				i +
																				1
																			} has been uploaded successfully.`,
																			variant:
																				"default",
																		});
																	} else {
																		console.error(
																			"Failed to upload the file."
																		);
																	}
																	setUploadingScreenshot(
																		null
																	);
																}}
																title="Upload Product Screenshot"
															/>
														</div>
													)
												)}
											</div>
											<Button
												variant="outline"
												size="sm"
												onClick={() =>
													setProduct((prev) => ({
														...prev,
														productScreenshots: [
															...prev.productScreenshots,
															"",
														],
													}))
												}
												className="mt-2"
											>
												<Plus className="h-4 w-4 mr-2" />
												Add Screenshot
											</Button>
										</div>

										<div className="space-y-2">
											<Label>Key Features</Label>
											<div className="space-y-3">
												{product.keyFeatures.map(
													(feature, i) => (
														<div
															key={i}
															className="flex items-center gap-2"
														>
															<Input
																placeholder="Enter key feature"
																value={feature}
																onChange={(e) =>
																	setProduct(
																		(
																			prev
																		) => {
																			const newFeatures =
																				[
																					...prev.keyFeatures,
																				];
																			newFeatures[
																				i
																			] =
																				e.target.value;
																			return {
																				...prev,
																				keyFeatures:
																					newFeatures,
																			};
																		}
																	)
																}
															/>
															<Button
																variant="ghost"
																size="sm"
																className="text-slate-500 hover:text-destructive"
																onClick={() =>
																	setProduct(
																		(
																			prev
																		) => {
																			const newFeatures =
																				prev.keyFeatures.filter(
																					(
																						_,
																						index
																					) =>
																						index !==
																						i
																				);
																			return {
																				...prev,
																				keyFeatures:
																					newFeatures,
																			};
																		}
																	)
																}
															>
																<Trash className="h-4 w-4" />
															</Button>
														</div>
													)
												)}
												<Button
													variant="outline"
													size="sm"
													onClick={() =>
														setProduct((prev) => ({
															...prev,
															keyFeatures: [
																...prev.keyFeatures,
																"",
															],
														}))
													}
												>
													<Plus className="h-4 w-4 mr-2" />
													Add Feature
												</Button>
											</div>
										</div>
									</div>
								</CardContent>
							</Card>
						</TabsContent>

						<TabsContent value="financials">
							<Card>
								<CardHeader>
									<CardTitle>Financial Information</CardTitle>
									<CardDescription>
										Add details about your funding and
										financial metrics
									</CardDescription>
								</CardHeader>
								<CardContent className="space-y-6">
									<div className="space-y-4">
										<div className="grid gap-4 md:grid-cols-2">
											<div className="space-y-2">
												<Label htmlFor="funding-raised">
													Total Funding Raised
												</Label>
												<div className="relative">
													<span className="absolute left-3 top-3 text-slate-400">
														$
													</span>
													<Input
														id="funding-raised"
														className="pl-7"
														defaultValue="4500000"
													/>
												</div>
											</div>

											<div className="space-y-2">
												<Label htmlFor="current-raise">
													Current Raise Target
												</Label>
												<div className="relative">
													<span className="absolute left-3 top-3 text-slate-400">
														$
													</span>
													<Input
														id="current-raise"
														className="pl-7"
														defaultValue="10000000"
													/>
												</div>
											</div>

											<div className="space-y-2">
												<Label htmlFor="arr">
													Annual Recurring Revenue
													(ARR)
												</Label>
												<div className="relative">
													<span className="absolute left-3 top-3 text-slate-400">
														$
													</span>
													<Input
														id="arr"
														className="pl-7"
														defaultValue="2400000"
													/>
												</div>
											</div>

											<div className="space-y-2">
												<Label htmlFor="growth">
													YoY Growth (%)
												</Label>
												<div className="relative">
													<Input
														id="growth"
														className="pr-7"
														defaultValue="187"
													/>
													<span className="absolute right-3 top-3 text-slate-400">
														%
													</span>
												</div>
											</div>

											<div className="space-y-2">
												<Label htmlFor="customers">
													Number of Customers
												</Label>
												<Input
													id="customers"
													type="number"
													defaultValue="52"
												/>
											</div>

											<div className="space-y-2">
												<Label htmlFor="burn-rate">
													Monthly Burn Rate
												</Label>
												<div className="relative">
													<span className="absolute left-3 top-3 text-slate-400">
														$
													</span>
													<Input
														id="burn-rate"
														className="pl-7"
														defaultValue="180000"
													/>
												</div>
											</div>

											<div className="space-y-2">
												<Label htmlFor="runway">
													Runway (months)
												</Label>
												<Input
													id="runway"
													type="number"
													defaultValue="18"
												/>
											</div>

											<div className="space-y-2">
												<Label htmlFor="valuation">
													Last Valuation
												</Label>
												<div className="relative">
													<span className="absolute left-3 top-3 text-slate-400">
														$
													</span>
													<Input
														id="valuation"
														className="pl-7"
														defaultValue="22000000"
													/>
												</div>
											</div>
										</div>

										<div className="space-y-2">
											<Label>Funding Rounds</Label>
											<div className="space-y-3">
												{[
													{
														round: "Seed",
														amount: "$1.2M",
														date: "May 2022",
														investors:
															"Y Combinator, Angel Investors",
													},
													{
														round: "Series A",
														amount: "$4.5M",
														date: "June 2023",
														investors:
															"Accel Partners, Sequoia Capital",
													},
												].map((round, i) => (
													<div
														key={i}
														className="rounded-lg border border-slate-200 p-4 dark:border-slate-700"
													>
														<div className="grid gap-3 md:grid-cols-4">
															<div>
																<Label>
																	Round
																</Label>
																<Input
																	defaultValue={
																		round.round
																	}
																/>
															</div>
															<div>
																<Label>
																	Amount
																</Label>
																<Input
																	defaultValue={
																		round.amount
																	}
																/>
															</div>
															<div>
																<Label>
																	Date
																</Label>
																<Input
																	defaultValue={
																		round.date
																	}
																/>
															</div>
															<div>
																<Label>
																	Investors
																</Label>
																<Input
																	defaultValue={
																		round.investors
																	}
																/>
															</div>
														</div>
													</div>
												))}
												<Button
													variant="outline"
													size="sm"
												>
													Add Funding Round
												</Button>
											</div>
										</div>

										<div className="space-y-2">
											<Label htmlFor="pitch-deck">
												Pitch Deck
											</Label>
											<div className="flex items-center gap-4 rounded-lg border border-dashed border-slate-300 p-4 dark:border-slate-700">
												<div className="flex h-12 w-12 items-center justify-center rounded bg-slate-100 dark:bg-slate-800">
													<Upload className="h-6 w-6 text-slate-500" />
												</div>
												<div className="flex-1">
													<p className="font-medium">
														Upload your pitch deck
													</p>
													<p className="text-sm text-slate-500 dark:text-slate-400">
														PDF or PowerPoint, max
														20MB
													</p>
												</div>
												<Button variant="outline">
													Upload
												</Button>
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

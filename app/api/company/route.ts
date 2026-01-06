import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import User from "@/lib/models/User";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { sendVerificationEmail } from "@/lib/email/emailVerification";

export async function GET(req: Request) {
	try {
		await dbConnect();
		const session = await getServerSession(authOptions);

		if (!session) {
			return new Response("Unauthorized", { status: 401 });
		}

		const userId = session.user.id;
		const user = await User.findById(userId).select("-password -__v");
		if (!user) {
			return new Response("User not found", { status: 404 });
		}

		return NextResponse.json(user, { status: 200 });
	} catch (error) {
		console.error("Error fetching user profile:", error);
		return NextResponse.json(
			{ error: "Something went wrong" },
			{ status: 500 }
		);
	}
}

export async function PUT(req: Request) {
	try {
		await dbConnect();
		const session = await getServerSession(authOptions);

		if (!session) {
			return new Response("Unauthorized", { status: 401 });
		}

		const userId = session.user.id;
		const user = await User.findById(userId).select("-password -__v");
		if (!user) {
			return new Response("User not found", { status: 404 });
		}

		const {
			companyName,
			image,
			form,
			teams,
			product,
			investmentThesis,
			portfolioCompanies,
			performanceMetrics,
		} = await req.json();
		console.log(investmentThesis);

		if (!companyName) {
			return new Response("Company name is required", { status: 400 });
		}

		if (image) {
			user.image = image;
		}
		user.companyName = companyName;

		if (form) {
			user.company = {
				...user.company,
				...form,
			};
		}

		// Handle team members
		if (teams) {
			if (
				!Array.isArray(teams) ||
				teams.some(
					(team: any) =>
						!team.name || !team.role || !team.image || !team.bio
				)
			) {
				return new Response(
					"Each team member must have a name, role, image, and bio",
					{ status: 400 }
				);
			}

			user.team = teams.map((team: any) => {
				return {
					name: team.name,
					role: team.role,
					image: team.image,
					bio: team.bio,
				};
			});
		}

		// Handle product information for startups
		if (product) {
			const keyFeatures = product.keyFeatures.filter(
				(feature: string) => feature.trim() !== ""
			);

			const productScreenshots = product.productScreenshots.filter(
				(screenshot: string) => screenshot.trim() !== ""
			);

			user.product = {
				...user.product,
				productName: product.productName,
				productDescription: product.productDescription,
				problem: product.problem,
				solution: product.solution,
				productScreenshots,
				keyFeatures,
			};
		}

		// Handle investment thesis for investors
		if (investmentThesis) {
			user.investmentThesis = {
				philosophy: investmentThesis.philosophy || "",
				lookingFor: Array.isArray(investmentThesis.lookingFor)
					? investmentThesis.lookingFor.filter(
							(item: string) => item.trim() !== ""
					  )
					: [],
				helpProvided: Array.isArray(investmentThesis.helpProvided)
					? investmentThesis.helpProvided.filter(
							(item: string) => item.trim() !== ""
					  )
					: [],
				focusAreas: Array.isArray(investmentThesis.focusAreas)
					? investmentThesis.focusAreas.filter(
							(item: string) => item.trim() !== ""
					  )
					: [],
				stage: investmentThesis.stage || "",
				checkSizeMin: investmentThesis.checkSizeMin
					? Number(investmentThesis.checkSizeMin)
					: undefined,
				checkSizeMax: investmentThesis.checkSizeMax
					? Number(investmentThesis.checkSizeMax)
					: undefined,
				geographicFocus: Array.isArray(investmentThesis.geographicFocus)
					? investmentThesis.geographicFocus.filter(
							(item: string) => item.trim() !== ""
					  )
					: [],
			};
		}

		// Handle portfolio companies for investors
		if (portfolioCompanies) {
			if (Array.isArray(portfolioCompanies)) {
				user.portfolioCompanies = portfolioCompanies
					.filter((company: any) => company.name?.trim() !== "")
					.map((company: any) => ({
						name: company.name,
						image: company.image || "",
						stage: company.stage || "",
						year: company.year
							? Number(company.year)
							: new Date().getFullYear(),
						industry: company.industry || "",
						description: company.description || "",
					}));
			}
		}

		// Handle performance metrics
		if (performanceMetrics) {
			user.performanceMetrics = {
				moic: performanceMetrics.moic
					? Number(performanceMetrics.moic)
					: undefined,
				irr: performanceMetrics.irr
					? Number(performanceMetrics.irr)
					: undefined,
				exits: performanceMetrics.exits
					? Number(performanceMetrics.exits)
					: undefined,
			};
		}

		await user.save();

		return NextResponse.json("Profile updated successfully", {
			status: 200,
		});
	} catch (error) {
		console.error("Error updating user profile:", error);
		return NextResponse.json(
			{ error: "Something went wrong" },
			{ status: 500 }
		);
	}
}

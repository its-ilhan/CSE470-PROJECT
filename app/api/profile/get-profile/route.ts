import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import User from "@/lib/models/User";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { sendVerificationEmail } from "@/lib/email/emailVerification";
import bcrypt from "bcrypt";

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

		const { name, email, companyName } = await req.json();
		if (!name || !email || !companyName) {
			return NextResponse.json(
				{ error: "Missing required fields" },
				{ status: 400 }
			);
		}

		let updateFields: any = { name, email, companyName };
		if (email !== user.email) {
			const existingUser = await User.findOne({ email });
			if (existingUser) {
				return NextResponse.json(
					{ error: "Email already in use" },
					{ status: 400 }
				);
			}

			await sendVerificationEmail({ name: user.name, email: user.email });

			updateFields.emailVerified = false;
		}

		const updatedUser = await User.findByIdAndUpdate(userId, updateFields, {
			new: true,
			runValidators: true,
		}).select("-password -__v");

		if (!updatedUser) {
			return new Response("User not found", { status: 404 });
		}

		return NextResponse.json(updatedUser, { status: 200 });
	} catch (error) {
		console.error("Error updating user profile:", error);
		return NextResponse.json(
			{ error: "Something went wrong" },
			{ status: 500 }
		);
	}
}

export async function POST(req: Request) {
	try {
		await dbConnect();
		const session = await getServerSession(authOptions);

		if (!session) {
			return new Response("Unauthorized", { status: 401 });
		}

		const userId = session.user.id;
		const user = await User.findById(userId).select("+password");
		if (!user) {
			return new Response("User not found", { status: 404 });
		}

		const { oldPassword, newPassword, confirmPassword } = await req.json();
		if (!oldPassword || !newPassword || !confirmPassword) {
			return NextResponse.json(
				{ error: "Missing required fields" },
				{ status: 400 }
			);
		}

		if (newPassword !== confirmPassword) {
			return NextResponse.json(
				{ error: "New password and confirm password do not match" },
				{ status: 400 }
			);
		}
		const isPasswordValid = await bcrypt.compare(
			oldPassword,
			user.password
		);

		if (!isPasswordValid) {
			return NextResponse.json(
				{ error: "Invalid current password" },
				{ status: 400 }
			);
		}

		const hashedPassword = await bcrypt.hash(newPassword, 10);
		const updatedUser = await User.findByIdAndUpdate(
			userId,
			{ password: hashedPassword },
			{ new: true, runValidators: true }
		).select("-password -__v");

		return NextResponse.json(updatedUser, { status: 200 });
	} catch (error) {
		console.error("Error updating user profile:", error);
		return NextResponse.json(
			{ error: "Something went wrong" },
			{ status: 500 }
		);
	}
}

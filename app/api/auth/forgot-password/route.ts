import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import User from "@/lib/models/User";
import { sendPasswordResetEmail } from "@/lib/email/passwordResetEmail";

export async function POST(req: Request) {
	try {
		await dbConnect();
		const { email } = await req.json();

		if (!email) {
			return NextResponse.json(
				{ error: "Email is required" },
				{ status: 400 }
			);
		}

		// Find the user but don't reveal if they exist for security
		const user = await User.findOne({ email });

		// We always return success, even if the email doesn't exist
		// This prevents email enumeration attacks
		if (user) {
			try {
				await sendPasswordResetEmail({
					name: user.name,
					email: user.email,
				});
			} catch (emailError) {
				console.error(
					"Error sending password reset email:",
					emailError
				);
				// Still return success to not reveal if email exists
			}
		}

		// Return success even if user doesn't exist to prevent email enumeration
		return NextResponse.json(
			{
				message:
					"If your email is registered, you will receive a password reset link",
			},
			{ status: 200 }
		);
	} catch (error) {
		console.error("Password reset request error:", error);
		return NextResponse.json(
			{ error: "Something went wrong" },
			{ status: 500 }
		);
	}
}

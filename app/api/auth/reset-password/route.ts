import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import dbConnect from "@/lib/dbConnect";
import User from "@/lib/models/User";

export async function POST(req: Request) {
	try {
		await dbConnect();
		const { token, password } = await req.json();

		if (!token || !password) {
			return NextResponse.json(
				{ error: "Token and password are required" },
				{ status: 400 }
			);
		}

		try {
			// Verify the token
			const decoded = jwt.verify(
				token,
				process.env.NEXTAUTH_SECRET as string
			) as { email: string; purpose: string };

			// Check if the token was created for password reset
			if (decoded.purpose !== "password-reset") {
				return NextResponse.json(
					{ error: "Invalid token purpose." },
					{ status: 400 }
				);
			}

			const email = decoded.email;

			// Find the user
			const user = await User.findOne({ email });
			if (!user) {
				return NextResponse.json(
					{ error: "User not found" },
					{ status: 404 }
				);
			}

			// Check if the new password is the same as the current one
			const isSamePassword = await bcrypt.compare(
				password,
				user.password
			);
			if (isSamePassword) {
				return NextResponse.json(
					{
						error: "New password cannot be the same as your current password",
					},
					{ status: 400 }
				);
			}

			// Hash the new password
			const salt = await bcrypt.genSalt(10);
			const hashedPassword = await bcrypt.hash(password, salt);

			// Update the user's password
			user.password = hashedPassword;
			await user.save();

			return NextResponse.json({
				message: "Password has been reset successfully",
			});
		} catch (jwtError: any) {
			if (jwtError.name === "TokenExpiredError") {
				return NextResponse.json(
					{
						error: "Token has expired. Please request a new password reset.",
					},
					{ status: 400 }
				);
			}

			return NextResponse.json(
				{ error: "Invalid token." },
				{ status: 400 }
			);
		}
	} catch (error) {
		console.error("Password reset error:", error);
		return NextResponse.json(
			{ error: "Something went wrong" },
			{ status: 500 }
		);
	}
}

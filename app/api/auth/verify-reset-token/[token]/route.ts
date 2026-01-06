import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export async function GET(
	req: Request,
	{ params }: { params: { token: string } }
) {
	try {
		const { token } = params;

		if (!token) {
			return NextResponse.json(
				{ error: "Missing token." },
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

			return NextResponse.json({
				message: "Token is valid.",
				email: decoded.email,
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
		console.error("Token verification error:", error);
		return NextResponse.json(
			{ error: "Something went wrong" },
			{ status: 500 }
		);
	}
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Mail } from "lucide-react";
import { ClipLoader } from "react-spinners";
import { useToast } from "@/hooks/use-toast";
import MainNavbar from "@/components/main-navbar";

export default function ForgotPasswordPage() {
	const [email, setEmail] = useState("");
	const [loading, setLoading] = useState(false);
	const [emailSent, setEmailSent] = useState(false);
	const { toast } = useToast();
	const router = useRouter();

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);

		try {
			const res = await fetch("/api/auth/forgot-password", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ email }),
			});

			const data = await res.json();

			if (!res.ok) {
				toast({
					title: "Error",
					description:
						data.error || "Something went wrong. Please try again.",
					variant: "destructive",
				});
			} else {
				setEmailSent(true);
				toast({
					title: "Email Sent",
					description:
						"If an account exists with this email, you will receive a password reset link.",
				});
			}
		} catch (error) {
			console.error("Forgot password error:", error);
			toast({
				title: "Error",
				description: "Something went wrong. Please try again later.",
				variant: "destructive",
			});
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 px-4 py-12 dark:from-slate-900 dark:to-slate-800 sm:px-6 lg:px-8">
			<MainNavbar />
			<div className="absolute inset-0 -z-10 bg-[url('/placeholder.svg?height=500&width=1500')] bg-cover bg-center opacity-5"></div>
			<Card className="w-full max-w-md backdrop-blur-sm bg-white/90 dark:bg-slate-900/90 border border-slate-200/50 dark:border-slate-700/50 shadow-xl">
				<CardHeader className="space-y-1">
					<CardTitle className="text-2xl font-bold text-center">
						{emailSent ? "Check Your Email" : "Reset Your Password"}
					</CardTitle>
					<CardDescription className="text-center">
						{emailSent
							? "We've sent you a link to reset your password"
							: "Enter your email address and we'll send you a link to reset your password"}
					</CardDescription>
				</CardHeader>
				<CardContent>
					{!emailSent ? (
						<form onSubmit={handleSubmit} className="space-y-4">
							<div className="space-y-2">
								<Label htmlFor="email">Email</Label>
								<div className="relative">
									<Mail className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
									<Input
										id="email"
										type="email"
										placeholder="name@example.com"
										className="pl-10"
										value={email}
										onChange={(e) =>
											setEmail(e.target.value)
										}
										required
									/>
								</div>
							</div>
							{loading ? (
								<div className="flex justify-center items-center">
									<ClipLoader size={30} color="#4caf50" />
								</div>
							) : (
								<Button type="submit" className="w-full">
									Send Reset Link
								</Button>
							)}
							<div className="mt-4 text-center text-sm">
								Remember your password?{" "}
								<Link
									href="/auth/login"
									className="font-medium text-primary hover:underline"
								>
									Sign in
								</Link>
							</div>
						</form>
					) : (
						<div className="space-y-6 text-center">
							<div className="flex flex-col items-center gap-4">
								<div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
									<Mail className="h-8 w-8 text-primary" />
								</div>
								<p className="text-base text-slate-700 dark:text-slate-300">
									We've sent a password reset link to{" "}
									<strong>{email}</strong>. Please check your
									inbox and follow the instructions to reset
									your password.
								</p>
								<p className="text-sm text-slate-500">
									Didn't receive an email? Check your spam
									folder or{" "}
									<button
										className="text-primary hover:underline"
										onClick={() => setEmailSent(false)}
									>
										try again
									</button>
								</p>
							</div>
							<div>
								<Link href="/auth/login">
									<Button
										variant="outline"
										className="w-full"
									>
										Return to Login
									</Button>
								</Link>
							</div>
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}

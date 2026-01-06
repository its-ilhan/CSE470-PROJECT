"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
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
import {
	EyeIcon,
	EyeOffIcon,
	LockKeyhole,
	AlertCircle,
	CheckCircle2,
} from "lucide-react";
import { ClipLoader } from "react-spinners";
import { useToast } from "@/hooks/use-toast";
import MainNavbar from "@/components/main-navbar";

export default function ResetPasswordPage() {
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [loading, setLoading] = useState(false);
	const [verifying, setVerifying] = useState(true);
	const [tokenValid, setTokenValid] = useState(false);
	const [resetComplete, setResetComplete] = useState(false);
	const [countdown, setCountdown] = useState(5);
	const { toast } = useToast();
	const router = useRouter();
	const { token } = useParams();

	useEffect(() => {
		const verifyToken = async () => {
			try {
				const res = await fetch(
					`/api/auth/verify-reset-token/${token}`
				);
				const data = await res.json();

				if (res.ok) {
					setTokenValid(true);
				} else {
					toast({
						title: "Invalid or Expired Link",
						description:
							data.error ||
							"This password reset link is invalid or has expired.",
						variant: "destructive",
					});
				}
			} catch (error) {
				console.error("Token verification error:", error);
				toast({
					title: "Error",
					description:
						"Something went wrong. Please try again later.",
					variant: "destructive",
				});
			} finally {
				setVerifying(false);
			}
		};

		if (token) {
			verifyToken();
		}
	}, [token, toast]);

	useEffect(() => {
		if (resetComplete) {
			const interval = setInterval(() => {
				setCountdown((prev) => prev - 1);
			}, 1000);
			return () => clearInterval(interval);
		}
	}, [resetComplete]);

	useEffect(() => {
		if (resetComplete && countdown <= 0) {
			router.push("/auth/login");
		}
	}, [countdown, resetComplete, router]);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (password !== confirmPassword) {
			toast({
				title: "Passwords do not match",
				description: "Please make sure your passwords match.",
				variant: "destructive",
			});
			return;
		}

		setLoading(true);
		try {
			const res = await fetch("/api/auth/reset-password", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					token: token as string,
					password,
				}),
			});

			const data = await res.json();

			if (!res.ok) {
				toast({
					title: "Error",
					description: data.error || "Failed to reset password.",
					variant: "destructive",
				});
			} else {
				setResetComplete(true);
				toast({
					title: "Password Reset Successful",
					description: "Your password has been successfully reset.",
				});
			}
		} catch (error) {
			console.error("Password reset error:", error);
			toast({
				title: "Error",
				description: "Something went wrong. Please try again later.",
				variant: "destructive",
			});
		} finally {
			setLoading(false);
		}
	};

	const renderContent = () => {
		if (verifying) {
			return (
				<div className="flex flex-col items-center justify-center space-y-4">
					<ClipLoader size={40} color="#00a8e6" />
					<p>Verifying your reset link...</p>
				</div>
			);
		}

		if (!tokenValid) {
			return (
				<div className="flex flex-col items-center justify-center space-y-4">
					<div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
						<AlertCircle className="h-8 w-8 text-red-600 dark:text-red-500" />
					</div>
					<div className="text-center">
						<h3 className="font-medium">Invalid or Expired Link</h3>
						<p className="text-sm text-slate-500 mt-2">
							This password reset link is invalid or has expired.
							Please request a new password reset link.
						</p>
						<Link href="/auth/forgot-password">
							<Button className="mt-4">Request New Link</Button>
						</Link>
					</div>
				</div>
			);
		}

		if (resetComplete) {
			return (
				<div className="flex flex-col items-center justify-center space-y-4">
					<div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
						<CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-500" />
					</div>
					<div className="text-center">
						<h3 className="font-medium">
							Password Reset Successfully!
						</h3>
						<p className="text-sm text-slate-500 mt-2">
							Your password has been reset successfully. You will
							be redirected to the login page in {countdown}{" "}
							seconds.
						</p>
						<Link href="/auth/login">
							<Button className="mt-4">Go to Login</Button>
						</Link>
					</div>
				</div>
			);
		}

		return (
			<form onSubmit={handleSubmit} className="space-y-4">
				<div className="space-y-2">
					<Label htmlFor="password">New Password</Label>
					<div className="relative">
						<LockKeyhole className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
						<Input
							id="password"
							type={showPassword ? "text" : "password"}
							className="pl-10 pr-10"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							required
						/>
						<Button
							type="button"
							variant="ghost"
							size="sm"
							className="absolute right-1 top-1 h-8 w-8 rounded-full p-0"
							onClick={() => setShowPassword(!showPassword)}
						>
							{showPassword ? (
								<EyeOffIcon className="h-5 w-5 text-slate-400" />
							) : (
								<EyeIcon className="h-5 w-5 text-slate-400" />
							)}
							<span className="sr-only">
								{showPassword
									? "Hide password"
									: "Show password"}
							</span>
						</Button>
					</div>
					<p className="text-xs text-slate-500">
						Password must be at least 8 characters long
					</p>
				</div>
				<div className="space-y-2">
					<Label htmlFor="confirm-password">
						Confirm New Password
					</Label>
					<div className="relative">
						<LockKeyhole className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
						<Input
							id="confirm-password"
							type={showConfirmPassword ? "text" : "password"}
							className="pl-10 pr-10"
							value={confirmPassword}
							onChange={(e) => setConfirmPassword(e.target.value)}
							required
						/>
						<Button
							type="button"
							variant="ghost"
							size="sm"
							className="absolute right-1 top-1 h-8 w-8 rounded-full p-0"
							onClick={() =>
								setShowConfirmPassword(!showConfirmPassword)
							}
						>
							{showConfirmPassword ? (
								<EyeOffIcon className="h-5 w-5 text-slate-400" />
							) : (
								<EyeIcon className="h-5 w-5 text-slate-400" />
							)}
							<span className="sr-only">
								{showConfirmPassword
									? "Hide password"
									: "Show password"}
							</span>
						</Button>
					</div>
				</div>
				{loading ? (
					<div className="flex justify-center items-center">
						<ClipLoader size={30} color="#4caf50" />
					</div>
				) : (
					<Button type="submit" className="w-full">
						Reset Password
					</Button>
				)}
			</form>
		);
	};

	return (
		<div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 px-4 py-12 dark:from-slate-900 dark:to-slate-800 sm:px-6 lg:px-8">
			<MainNavbar />
			<div className="absolute inset-0 -z-10 bg-[url('/placeholder.svg?height=500&width=1500')] bg-cover bg-center opacity-5"></div>
			<Card className="w-full max-w-md backdrop-blur-sm bg-white/90 dark:bg-slate-900/90 border border-slate-200/50 dark:border-slate-700/50 shadow-xl">
				<CardHeader className="space-y-1">
					<CardTitle className="text-2xl font-bold text-center">
						{resetComplete
							? "Password Reset Complete"
							: tokenValid
							? "Create New Password"
							: "Reset Password"}
					</CardTitle>
					<CardDescription className="text-center">
						{resetComplete
							? "You can now login with your new password"
							: tokenValid
							? "Your new password must be different from previously used passwords"
							: "Verifying your reset link"}
					</CardDescription>
				</CardHeader>
				<CardContent>{renderContent()}</CardContent>
			</Card>
		</div>
	);
}

import { NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";

interface CloudinaryUploadResponse {
	secure_url: string;
}

export async function POST(req: Request) {
	const formData = await req.formData();
	const file = formData.get("file") as File;

	if (!file) {
		return NextResponse.json(
			{ error: "No file provided" },
			{ status: 400 }
		);
	}

	try {
		const arrayBuffer = await file.arrayBuffer();
		const buffer = Buffer.from(arrayBuffer);

		const uploadResult = await new Promise<CloudinaryUploadResponse>(
			(resolve, reject) => {
				const stream = cloudinary.uploader.upload_stream(
					{ folder: "ventureconnect" },
					(error, result) => {
						if (error) return reject(error);
						resolve(result as CloudinaryUploadResponse);
					}
				);
				stream.end(buffer);
			}
		);

		return NextResponse.json({ url: uploadResult.secure_url });
	} catch (error) {
		console.error("Cloudinary upload error:", error);
		return NextResponse.json(
			{ error: "Failed to upload file" },
			{ status: 500 }
		);
	}
}

/**
 * Uploads a photo file to the server and returns the URL of the uploaded photo.
 *
 * @param file - The file to be uploaded. Must be a valid `File` object.
 * @returns A promise that resolves to the URL of the uploaded photo as a string if the upload is successful,
 *          or `null` if the upload fails or no file is provided.
 *
 * @remarks
 * - The function sends a POST request to the `/api/upload` endpoint with the file included in a `FormData` object.
 * - If the server responds with an error or the request fails, the function logs the error to the console and returns `null`.
 * - Ensure that the server endpoint `/api/upload` is properly configured to handle file uploads.
 *
 * @example
 * const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
 *     const file = e.target.files?.[0];
 *     if (!file) return;
 *
 *     const uploadedUrl = await uploadPhoto(file);
 *
 *     if (uploadedUrl) {
 *         console.log("Uploaded file URL:", uploadedUrl);
 *     } else {
 *         console.error("Failed to upload the file.");
 *     }
 * };
 */
export async function uploadPhoto(file: File): Promise<string | null> {
	if (!file) {
		console.error("No file provided for upload.");
		return null;
	}

	const formData = new FormData();
	formData.append("file", file);

	try {
		const response = await fetch("/api/upload", {
			method: "POST",
			body: formData,
		});

		const data = await response.json();

		if (!response.ok) {
			console.error("Upload failed:", data.error);
			return null;
		}

		return data.url;
	} catch (error) {
		console.error("Error uploading photo:", error);
		return null;
	}
}

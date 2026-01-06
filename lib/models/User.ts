import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUser extends Document {
	name: string;
	email: string;
	password: string;
	roles: ("startup" | "investor")[];
	companyName: string;
	no_of_connections: string;
	connections: string[];
	connectionRequestsSent: string[];
	connectionRequestsReceived: string[];
	image?: string;
	emailVerified: boolean;
	twoFactorEnabled: boolean;
	followers: string[];
	following: string[];
	company: {
		founded?: string;
		website?: string;
		contactEmail?: string;
		location?: string;
		industry?: string;
		fundingStage?: string;
		tagline?: string;
		about?: string;
		investmentFocus?: string;
		portfolioSize?: number;
		assetUnderManagement?: number;
	};
	investmentThesis?: {
		philosophy?: string;
		lookingFor?: string[];
		helpProvided?: string[];
		focusAreas?: string[];
		stage?: string;
		checkSizeMin?: number;
		checkSizeMax?: number;
		geographicFocus?: string[];
	};
	portfolioCompanies?: {
		name: string;
		image?: string;
		stage: string;
		year: number;
		industry: string;
		description: string;
	}[];
	product?: {
		productName: string;
		productDescription: string;
		problem: string;
		solution: string;
		productScreenshots: string[];
		keyFeatures: string[];
	};
	team?: {
		name: string;
		role: string;
		image?: string;
		bio?: string;
	}[];
	performanceMetrics?: {
		moic?: number;
		irr?: number;
		exits?: number;
	};
	createdAt: Date;
	updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
	{
		name: { type: String, required: true },
		email: { type: String, required: true, unique: true },
		password: { type: String, required: true },
		roles: {
			type: [String],
			enum: ["startup", "investor"],
			required: true,
		},
		companyName: { type: String, required: true },
		connections: [{ type: Schema.Types.ObjectId, ref: "User" }],
		connectionRequestsSent: [{ type: Schema.Types.ObjectId, ref: "User" }],
		connectionRequestsReceived: [{ type: Schema.Types.ObjectId, ref: "User" }],
		image: { type: String },
		emailVerified: { type: Boolean, default: false },
		twoFactorEnabled: { type: Boolean, default: false },
		followers: [{ type: Schema.Types.ObjectId, ref: "User" }],
		following: [{ type: Schema.Types.ObjectId, ref: "User" }],
		company: {
			founded: { type: String },
			website: { type: String },
			contactEmail: { type: String },
			location: { type: String },
			industry: { type: String },
			fundingStage: { type: String },
			tagline: { type: String },
			about: { type: String },
			investmentFocus: { type: String },
			portfolioSize: { type: Number },
			assetUnderManagement: { type: Number },
		},
		investmentThesis: {
			philosophy: { type: String },
			lookingFor: [{ type: String }],
			helpProvided: [{ type: String }],
			focusAreas: [{ type: String }],
			stage: { type: String },
			checkSizeMin: { type: Number },
			checkSizeMax: { type: Number },
			geographicFocus: [{ type: String }],
		},
		portfolioCompanies: [
			{
				name: { type: String },
				image: { type: String },
				stage: { type: String },
				year: { type: Number },
				industry: { type: String },
				description: { type: String },
			},
		],
		product: {
			productName: { type: String },
			productDescription: { type: String },
			problem: { type: String },
			solution: { type: String },
			productScreenshots: [{ type: String }],
			keyFeatures: [{ type: String }],
		},
		team: [
			{
				name: String,
				role: String,
				image: String,
				bio: String,
			},
		],
		performanceMetrics: {
			moic: { type: Number },
			irr: { type: Number },
			exits: { type: Number },
		},
	},
	{ timestamps: true }
);

const User: Model<IUser> =
	mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;

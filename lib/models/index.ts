// Import and re-export all models to ensure they are registered
import FundingRequest from "./FundingRequest";
import Bid from "./Bid";
import User from "./User";

// Registers all models with mongoose
export { FundingRequest, Bid, User };

// Import this file on app initialization to register all models
export default {
  FundingRequest,
  Bid,
  User,
};

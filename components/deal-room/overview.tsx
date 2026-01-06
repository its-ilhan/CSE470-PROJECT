import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Gavel } from "lucide-react";

interface Metric {
  arr?: string;
  growth?: string;
  customers?: string;
  runway?: string;
  cac?: string;
  ltv?: string;
}

interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  image?: string;
}

interface StartupData {
  name: string;
  tagline: string;
  industry?: string[];
  location: string;
  foundedYear: string;
  teamSize: number;
  website?: string;
  metrics?: Metric;
  team?: TeamMember[];
}

interface DealRoomOverviewProps {
  startup: StartupData;
  description: string;
  isInvestor: boolean;
  isDealAccepted?: boolean;
  onShowBidForm: () => void;
}

export default function DealRoomOverview({
  startup,
  description,
  isInvestor,
  isDealAccepted = false,
  onShowBidForm,
}: DealRoomOverviewProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-2">Funding Request</h3>
        <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line">
          {description}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Company Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pt-0">
            <div className="flex justify-between">
              <span className="text-sm text-slate-500 dark:text-slate-400">
                Industry
              </span>
              <span className="text-sm font-medium">
                {startup.industry?.join(", ") || "Not specified"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-slate-500 dark:text-slate-400">
                Location
              </span>
              <span className="text-sm font-medium">{startup.location}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-slate-500 dark:text-slate-400">
                Founded
              </span>
              <span className="text-sm font-medium">{startup.foundedYear}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-slate-500 dark:text-slate-400">
                Team Size
              </span>
              <span className="text-sm font-medium">
                {startup.teamSize} employees
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-slate-500 dark:text-slate-400">
                Website
              </span>
              <a
                href={startup.website || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-primary hover:underline"
              >
                {startup.website
                  ? startup.website.replace(/^https?:\/\//, "")
                  : "Not available"}
              </a>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Key Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pt-0">
            {startup.metrics && startup.metrics.arr && (
              <div className="flex justify-between">
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  ARR
                </span>
                <span className="text-sm font-medium">
                  {startup.metrics.arr}
                </span>
              </div>
            )}
            {startup.metrics && startup.metrics.growth && (
              <div className="flex justify-between">
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  YoY Growth
                </span>
                <span className="text-sm font-medium">
                  {startup.metrics.growth}
                </span>
              </div>
            )}
            {startup.metrics && startup.metrics.customers && (
              <div className="flex justify-between">
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  Customers
                </span>
                <span className="text-sm font-medium">
                  {startup.metrics.customers}
                </span>
              </div>
            )}
            {startup.metrics && startup.metrics.runway && (
              <div className="flex justify-between">
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  Runway
                </span>
                <span className="text-sm font-medium">
                  {startup.metrics.runway}
                </span>
              </div>
            )}
            {startup.metrics && startup.metrics.cac && (
              <div className="flex justify-between">
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  CAC
                </span>
                <span className="text-sm font-medium">
                  {startup.metrics.cac}
                </span>
              </div>
            )}
            {startup.metrics && startup.metrics.ltv && (
              <div className="flex justify-between">
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  LTV
                </span>
                <span className="text-sm font-medium">
                  {startup.metrics.ltv}
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Team</h3>
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
          {startup.team &&
            startup.team.map((member) => (
              <div
                key={member.id}
                className="flex flex-col items-center text-center p-4 rounded-lg border border-slate-200 dark:border-slate-700"
              >
                <Avatar className="h-16 w-16 mb-2">
                  <AvatarImage src={member.image} alt={member.name} />
                  <AvatarFallback>{member.name.substring(0, 2)}</AvatarFallback>
                </Avatar>
                <h4 className="font-semibold">{member.name}</h4>
                <p className="text-sm text-primary mb-2">{member.role}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {member.bio}
                </p>
              </div>
            ))}
        </div>
      </div>

      {isInvestor && (
        <div className="flex justify-center">
          {!isDealAccepted ? (
            <Button size="lg" className="gap-2" onClick={onShowBidForm}>
              <Gavel className="h-5 w-5" />
              Make an Offer
            </Button>
          ) : (
            <Button size="lg" className="gap-2" disabled>
              <Gavel className="h-5 w-5" />
              Deal Already Accepted
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

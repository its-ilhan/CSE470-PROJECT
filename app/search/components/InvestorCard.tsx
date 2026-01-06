"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Building2, MapPin, Tag } from "lucide-react";
import Link from "next/link";
import { InvestorItem } from "../types";

interface InvestorCardProps {
  investor: InvestorItem;
}

export default function InvestorCard({ investor }: InvestorCardProps) {
  return (
    <Link href={`/profile/investor/${investor.id}`}>
      <Card className="h-full overflow-hidden backdrop-blur-sm bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-700/50 transition-all duration-200 hover:shadow-md hover:translate-y-[-4px]">
        <CardContent className="p-0">
          <div className="relative h-32 bg-slate-100 dark:bg-slate-800">
            <div className="absolute inset-0 flex items-center justify-center">
              <img
                src={investor.logo || "/placeholder.svg"}
                alt={investor.name}
                className="h-16 w-16 rounded-lg object-cover"
              />
            </div>
          </div>
          <div className="p-4">
            <h3 className="font-semibold">{investor.name}</h3>
            <p className="mb-2 text-sm text-primary">
              {investor.investmentFocus}
            </p>
            <p className="mb-4 text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
              {investor.description}
            </p>
            <div className="flex flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400">
              {investor.location && (
                <div className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  <span>{investor.location}</span>
                </div>
              )}
              {investor.stage && (
                <div className="flex items-center gap-1">
                  <Tag className="h-3 w-3" />
                  <span>{investor.stage}</span>
                </div>
              )}
              {investor.portfolioSize !== undefined && (
                <div className="flex items-center gap-1">
                  <Building2 className="h-3 w-3" />
                  <span>{investor.portfolioSize} companies</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

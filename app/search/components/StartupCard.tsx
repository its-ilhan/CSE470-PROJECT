"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, DollarSign, Users } from "lucide-react";
import Link from "next/link";
import { StartupItem } from "../types";
import Image from "next/image";

interface StartupCardProps {
  startup: StartupItem;
}

export default function StartupCard({ startup }: StartupCardProps) {
  return (
    <Link href={`/profile/startup/${startup.id}`}>
      <Card className="h-full overflow-hidden backdrop-blur-sm bg-white/90 dark:bg-slate-900/90 border border-slate-200/50 dark:border-slate-700/50 transition-all duration-200 hover:shadow-lg hover:translate-y-[-4px]">
        <CardContent className="p-0">
          <div className="relative h-36 bg-gradient-to-r from-primary/10 to-primary/5 dark:from-primary/20 dark:to-primary/10">
            <div className="absolute inset-0 flex items-center justify-center">
              {startup.logo ? (
                <Image
                  src={startup.logo}
                  alt={startup.name}
                  width={64}
                  height={64}
                  className="h-16 w-16 rounded-lg object-cover shadow-sm"
                />
              ) : (
                <div className="h-16 w-16 rounded-lg bg-primary/20 flex items-center justify-center text-lg font-bold text-primary">
                  {startup.name.substring(0, 2).toUpperCase()}
                </div>
              )}
            </div>
            {startup.stage && (
              <div className="absolute top-3 right-3">
                <Badge className="bg-primary/90 shadow-sm">
                  {startup.stage}
                </Badge>
              </div>
            )}
          </div>
          <div className="p-5">
            <h3 className="font-semibold text-lg mb-1 line-clamp-1">
              {startup.name}
            </h3>
            <p className="mb-2 text-sm font-medium text-primary">
              {startup.industry}
            </p>
            <p className="mb-4 text-sm text-slate-600 dark:text-slate-300 line-clamp-2 h-10">
              {startup.description}
            </p>
            <div className="flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
              {startup.location && (
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full">
                  <MapPin className="h-3 w-3" />
                  <span>{startup.location}</span>
                </div>
              )}
              {startup.fundingRaised && (
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full">
                  <DollarSign className="h-3 w-3" />
                  <span>{startup.fundingRaised}</span>
                </div>
              )}
              {startup.teamSize && (
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full">
                  <Users className="h-3 w-3" />
                  <span>{startup.teamSize}</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

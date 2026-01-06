"use client";

import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { FilterState, SearchType } from "../types";

interface FilterAccordionProps {
  searchType: SearchType;
  filterState: FilterState;
  toggleFilter: (
    filter: string,
    type: "industry" | "stage" | "location" | "focus"
  ) => void;
  setStartupFundingRange: (value: [number, number]) => void;
  setInvestorCheckSizeRange: (value: [number, number]) => void;
}

export default function FilterAccordion({
  searchType,
  filterState,
  toggleFilter,
  setStartupFundingRange,
  setInvestorCheckSizeRange,
}: FilterAccordionProps) {
  const industries = [
    "AI",
    "Data Analytics",
    "SaaS",
    "Fintech",
    "Healthcare",
    "E-commerce",
  ];
  const investmentFocus = [
    "AI/ML",
    "Fintech",
    "Healthcare",
    "SaaS",
    "Consumer",
    "Enterprise",
  ];
  const stages = ["Pre-seed", "Seed", "Series A", "Series B", "Series C+"];
  const locations = [
    "San Francisco, CA",
    "New York, NY",
    "Austin, TX",
    "Boston, MA",
    "London, UK",
    "Remote",
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <Accordion type="multiple" className="w-full">
        {searchType === "startups" ? (
          <>
            <AccordionItem value="industry">
              <AccordionTrigger className="text-sm font-medium">
                Industry
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-2">
                  {industries.map((industry) => (
                    <div key={industry} className="flex items-center space-x-2">
                      <Checkbox
                        id={`industry-${industry}`}
                        checked={filterState.industries.includes(industry)}
                        onCheckedChange={() =>
                          toggleFilter(industry, "industry")
                        }
                      />
                      <label
                        htmlFor={`industry-${industry}`}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {industry}
                      </label>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="funding">
              <AccordionTrigger className="text-sm font-medium">
                Funding Range
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4">
                  <Slider
                    value={filterState.fundingRange}
                    min={0}
                    max={20}
                    step={1}
                    onValueChange={(value) =>
                      setStartupFundingRange(value as [number, number])
                    }
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-sm">
                      ${filterState.fundingRange[0]}M
                    </span>
                    <span className="text-sm">
                      ${filterState.fundingRange[1]}M+
                    </span>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </>
        ) : (
          <>
            <AccordionItem value="focus">
              <AccordionTrigger className="text-sm font-medium">
                Investment Focus
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-2">
                  {investmentFocus.map((focus) => (
                    <div key={focus} className="flex items-center space-x-2">
                      <Checkbox
                        id={`focus-${focus}`}
                        checked={filterState.focus.includes(focus)}
                        onCheckedChange={() => toggleFilter(focus, "focus")}
                      />
                      <label
                        htmlFor={`focus-${focus}`}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {focus}
                      </label>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="check-size">
              <AccordionTrigger className="text-sm font-medium">
                Check Size
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4">
                  <Slider
                    value={filterState.checkSizeRange}
                    min={0}
                    max={5}
                    step={0.5}
                    onValueChange={(value) =>
                      setInvestorCheckSizeRange(value as [number, number])
                    }
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-sm">
                      ${filterState.checkSizeRange[0]}M
                    </span>
                    <span className="text-sm">
                      ${filterState.checkSizeRange[1]}M+
                    </span>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </>
        )}

        <AccordionItem value="stage">
          <AccordionTrigger className="text-sm font-medium">
            Stage
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2">
              {stages.map((stage) => (
                <div key={stage} className="flex items-center space-x-2">
                  <Checkbox
                    id={`stage-${stage}`}
                    checked={filterState.stages.includes(stage)}
                    onCheckedChange={() => toggleFilter(stage, "stage")}
                  />
                  <label
                    htmlFor={`stage-${stage}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {stage}
                  </label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="location">
          <AccordionTrigger className="text-sm font-medium">
            Location
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2">
              {locations.map((location) => (
                <div key={location} className="flex items-center space-x-2">
                  <Checkbox
                    id={`location-${location}`}
                    checked={filterState.locations.includes(location)}
                    onCheckedChange={() => toggleFilter(location, "location")}
                  />
                  <label
                    htmlFor={`location-${location}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {location}
                  </label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

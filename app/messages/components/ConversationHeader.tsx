import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ArrowLeft,
  MoreHorizontal,
  Phone,
  Star,
  Video,
  User,
  Trash,
  Flag,
} from "lucide-react";

interface UserType {
  id: string;
  name: string;
  image: string;
  role?: string;
  companyName?: string;
}

interface ConversationHeaderProps {
  user: UserType | null;
  onBack: () => void;
  isMobile: boolean;
}

export default function ConversationHeader({
  user,
  onBack,
  isMobile,
}: ConversationHeaderProps) {
  if (!user) return null;

  return (
    <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
      <div className="flex items-center">
        {isMobile && (
          <Button variant="ghost" size="icon" className="mr-2" onClick={onBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
        )}
        <Avatar className="h-10 w-10 mr-3">
          <AvatarImage src={user.image} alt={user.name} />
          <AvatarFallback>
            {user.name
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </AvatarFallback>
        </Avatar>
        <div>
          <h2 className="font-medium">{user.name}</h2>
          {user.role && (
            <p className="text-xs text-slate-500">
              {user.role}
              {user.companyName && `, ${user.companyName}`}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center">
        <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-500">
          <Phone className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-500">
          <Video className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-500">
          <Star className="h-5 w-5" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 text-slate-500"
            >
              <MoreHorizontal className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem className="flex items-center">
              <User className="mr-2 h-4 w-4" />
              <span>View profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex items-center">
              <Star className="mr-2 h-4 w-4" />
              <span>Add to starred</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex items-center text-red-500">
              <Trash className="mr-2 h-4 w-4" />
              <span>Delete conversation</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex items-center text-amber-500">
              <Flag className="mr-2 h-4 w-4" />
              <span>Report</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

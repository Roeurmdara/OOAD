"use client";

import type React from "react";

import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogOut, Upload } from "lucide-react";
import { useRef } from "react";

export function ProfileDropdown() {
  const { currentUser, logout, updateUser } = useAuth();
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const imageData = event.target?.result as string;
        if (currentUser) {
          updateUser(currentUser.id, { profileImage: imageData });
        }
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const getRoleLabel = () => {
    switch (currentUser?.role) {
      case "admin":
        return t("admin");
      case "teacher":
        return t("teacher");
      case "student":
        return t("student");
      default:
        return t("user");
    }
  };

  if (!currentUser) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="rounded-full p-0 w-10 h-10">
          <Avatar className="w-10 h-10">
            <AvatarImage
              src={currentUser.profileImage || "/placeholder.svg"}
              alt={currentUser.name}
            />
            <AvatarFallback className="bg-blue-500 text-white font-bold">
              {currentUser.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <div className="px-4 py-3">
          <div className="flex items-center gap-3 mb-3">
            <Avatar className="w-12 h-12">
              <AvatarImage
                src={currentUser.profileImage || "/placeholder.svg"}
                alt={currentUser.name}
              />
              <AvatarFallback className="bg-blue-500 text-white font-bold">
                {currentUser.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-semibold truncate">{currentUser.name}</p>
              <p className="text-sm text-gray-500 truncate">
                {currentUser.email}
              </p>
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-gray-500">{t("role")}:</p>
            <p className="text-sm font-medium capitalize">{getRoleLabel()}</p>
          </div>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={() => fileInputRef.current?.click()}
          className="cursor-pointer flex items-center gap-2"
        >
          <Upload className="w-4 h-4" />
          {t("uploadProfileImage")}
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={async () => {
            await logout();
          }}
          className="cursor-pointer text-red-600 flex items-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          {t("logout")}
        </DropdownMenuItem>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

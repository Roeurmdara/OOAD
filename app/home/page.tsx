"use client";

import type React from "react";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  GraduationCap,
  Plus,
  Users,
  Copy,
  Check,
} from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ProfileDropdown } from "@/components/profile-dropdown";

export default function HomePage() {
  const {
    currentUser,
    logout,
    createGroup,
    joinGroup,
    getMyGroups,
    getGroupsITeach,
    getGroupsIAmStudentIn,
  } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isJoinDialogOpen, setIsJoinDialogOpen] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupDescription, setGroupDescription] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [error, setError] = useState("");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      setRedirecting(true); // optional, to render a loading state
      router.push("/");
    }
  }, [currentUser, router]);

  if (!currentUser || redirecting) {
    return <div>Redirecting...</div>; // Prevent rendering while redirecting
  }

  const myGroups = getMyGroups();
  const teachingGroups = getGroupsITeach();
  const studentGroups = getGroupsIAmStudentIn();

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!groupName || !groupDescription) {
      setError("Please fill in all fields");
      return;
    }

    const created = await createGroup(groupName, groupDescription);
    if (!created) {
      setError("Failed to create group");
      return;
    }
    setGroupName("");
    setGroupDescription("");
    setIsCreateDialogOpen(false);
  };

  const handleJoinGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!joinCode) {
      setError("Please enter a group code");
      return;
    }

    const success = await joinGroup(joinCode);
    if (success) {
      setJoinCode("");
      setIsJoinDialogOpen(false);
    } else {
      setError("Invalid group code or you're already a member");
    }
  };

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold">{t("classroomPortal")}</h1>
              <p className="text-sm text-muted-foreground">
                {currentUser.name}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ProfileDropdown />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">
              {t("myGroups")}
            </h2>
            <p className="text-muted-foreground mt-2">
              {t("createGroupsShareAssignments")}
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setIsJoinDialogOpen(true)} variant="outline">
              <Users className="w-4 h-4 mr-2" />
              {t("joinGroup")}
            </Button>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              {t("createGroup")}
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("totalGroups")}
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{myGroups.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {t("groupsYourePartOf")}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("teaching")}
              </CardTitle>
              <GraduationCap className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{teachingGroups.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {t("groupsYouCreated")}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("learning")}
              </CardTitle>
              <BookOpen className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{studentGroups.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {t("groupsYouJoined")}
              </p>
            </CardContent>
          </Card>
        </div>

        {myGroups.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">{t("noGroupsYet")}</p>
              <div className="flex gap-2 justify-center">
                <Button
                  onClick={() => setIsJoinDialogOpen(true)}
                  variant="outline"
                >
                  <Users className="w-4 h-4 mr-2" />
                  {t("joinGroup")}
                </Button>
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  {t("createGroup")}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {myGroups.map((group) => {
              const isTeacher = group.createdBy === currentUser.id;
              return (
                <Card
                  key={group.id}
                  className="hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() =>
                    router.push(
                      isTeacher
                        ? `/teacher/${group.id}`
                        : `/student/${group.id}`
                    )
                  }
                >
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-lg">{group.name}</CardTitle>
                      <Badge variant={isTeacher ? "default" : "secondary"}>
                        {isTeacher ? t("teacher") : t("student")}
                      </Badge>
                    </div>
                    <CardDescription className="text-balance line-clamp-2">
                      {group.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Users className="w-4 h-4" />
                        <span>
                          {group.members.length} {t("members")}
                        </span>
                      </div>
                      {isTeacher && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            copyToClipboard(group.code);
                          }}
                        >
                          {copiedCode === group.code ? (
                            <Check className="w-4 h-4 mr-1" />
                          ) : (
                            <Copy className="w-4 h-4 mr-1" />
                          )}
                          {group.code}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      {/* Create Group Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("createGroup")}</DialogTitle>
            <DialogDescription>{t("shareCodeWithStudents")}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateGroup} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="group-name">{t("groupName")}</Label>
              <Input
                id="group-name"
                placeholder={t("exampleGroupName")}
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="group-description">{t("groupDescription")}</Label>
              <Textarea
                id="group-description"
                placeholder={t("describeGroupPurpose")}
                value={groupDescription}
                onChange={(e) => setGroupDescription(e.target.value)}
                rows={3}
                required
              />
            </div>
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCreateDialogOpen(false)}
              >
                {t("cancel")}
              </Button>
              <Button type="submit">
                <Plus className="w-4 h-4 mr-2" />
                {t("create")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Join Group Dialog */}
      <Dialog open={isJoinDialogOpen} onOpenChange={setIsJoinDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("joinGroup")}</DialogTitle>
            <DialogDescription>{t("enterGroupCodeToJoin")}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleJoinGroup} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="join-code">{t("groupCode")}</Label>
              <Input
                id="join-code"
                placeholder={t("exampleCode")}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                required
                maxLength={6}
              />
            </div>
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsJoinDialogOpen(false)}
              >
                {t("cancel")}
              </Button>
              <Button type="submit">
                <Users className="w-4 h-4 mr-2" />
                {t("join")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

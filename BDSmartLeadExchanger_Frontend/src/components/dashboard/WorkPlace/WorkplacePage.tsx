"use client";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  PageHeaderSkeleton,
  SearchFilterSkeleton,
  TableSkeleton,
} from "@/components/ui/skeletons";
import { getWorkPlace } from "@/services/jobService";
import { getPlatformSettings } from "@/services/settingsService";

import {
  AlertTriangle,
  CheckCircle,
  Clock,
  Filter,
  Search,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

interface WorkplaceJob {
  id: string;
  title: string;
  description: string;
  requirements: string;
  payment: number;
  postedBy: string;
  timeRemaining: string;
  difficulty: "easy" | "medium" | "hard";
  category: string;
  estimatedTime: string;
}
const sortWorkplaceJobs = (jobs: any[]) => {
  return [...(jobs || [])].sort((a, b) => {
    const balanceA = a?.postedBy?.surfingBalance ?? 0;
    const balanceB = b?.postedBy?.surfingBalance ?? 0;
    if (balanceB !== balanceA) {
      return balanceB - balanceA; // Primary: surfing_balance DESC
    }
    const createdA = new Date(a?.createdAt || 0).getTime();
    const createdB = new Date(b?.createdAt || 0).getTime();
    return createdA - createdB; // Tie-breaker: createdAt ASC (earlier first)
  });
};

const Workplace = () => {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selectedJob, setSelectedJob] = useState<any | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [workplaceJobs, setworkplaceJobs] = useState<any[]>([]);
  const [reappearanceIntervalHours, setReappearanceIntervalHours] =
    useState<number>(24);
  const [isLoading, setIsLoading] = useState(true);

  const filteredJobs = sortWorkplaceJobs(workplaceJobs)?.filter((job) => {
    const query = searchTerm.toLowerCase();
    const matchesSearch =
      (job?.title || "").toLowerCase().includes(query) ||
      (job?.postedBy?.email || "").toLowerCase().includes(query) ||
      (job?.postedBy?.name || "").toLowerCase().includes(query) ||
      (job?.description || "").toLowerCase().includes(query);
    const matchesCategory =
      categoryFilter === "all" ||
      (job?.category || "").toLowerCase().includes(categoryFilter.toLowerCase());
    return matchesSearch && matchesCategory;
  });

  const fetchJobsAndSettings = useCallback(async (showSkeleton = true) => {
    if (showSkeleton) setIsLoading(true);
    try {
      const [jobsRes, settingsRes] = await Promise.all([
        getWorkPlace(),
        getPlatformSettings(),
      ]);
      setworkplaceJobs(sortWorkplaceJobs(jobsRes?.data || []));
      if (settingsRes?.success && settingsRes?.data?.reappearanceIntervalHours) {
        setReappearanceIntervalHours(
          settingsRes.data.reappearanceIntervalHours
        );
      }
    } catch (error) {
      console.error("Error fetching workplace jobs");
    } finally {
      if (showSkeleton) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobsAndSettings(true);

    const handleFocus = () => {
      fetchJobsAndSettings(false);
    };
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [fetchJobsAndSettings]);

  const getDifficultyBadge = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return (
          <Badge className="bg-success text-success-foreground">Easy</Badge>
        );
      case "medium":
        return (
          <Badge className="bg-warning text-warning-foreground">Medium</Badge>
        );
      case "hard":
        return (
          <Badge className="bg-destructive text-destructive-foreground">
            Hard
          </Badge>
        );
      default:
        return <Badge variant="secondary">{difficulty}</Badge>;
    }
  };

  const handleJobClick = (job: any) => {
    setSelectedJob(job);
    setIsDialogOpen(true);
  };

  const handleAcceptJob = () => {
    console.log(selectedJob);
    if (selectedJob) {
      router.push(
        `/user/dashboard/workplace/${selectedJob?._id}?job=${encodeURIComponent(
          JSON.stringify(selectedJob?.title),
        )}`,
      );
    }
    setIsDialogOpen(false);
  };

  const handleRejectJob = () => {
    setIsDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      {isLoading ? (
        <PageHeaderSkeleton />
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
              Workplace
            </h1>
            <p className="text-muted-foreground mt-1">
              Browse and complete available jobs from the community
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="secondary"
              className="bg-blue-50 text-blue-700 border border-blue-200"
            >
              <Clock className="w-3 h-3 mr-1" />
              Reappears every {reappearanceIntervalHours}{" "}
              {reappearanceIntervalHours === 1 ? "hour" : "hours"} after
              submission
            </Badge>
            <Badge variant="outline">
              <Users className="w-3 h-3 mr-1" />
              {filteredJobs?.length} Available
            </Badge>
          </div>
        </div>
      )}

      {/* Filters */}
      {isLoading ? (
        <SearchFilterSkeleton />
      ) : (
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search jobs, name, email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex items-center space-x-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <select
                  className="px-3 py-2 border border-input rounded-md bg-background"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="all">All Categories</option>
                  <option value="sign">Sign Up</option>
                  <option value="app">App Install</option>
                  <option value="social">Social Media</option>
                  <option value="data">Data Entry</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Jobs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Available Jobs</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <TableSkeleton rows={5} columns={3} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">Post By</th>
                    <th className="text-left py-3 px-4">Job Title</th>
                    <th className="text-left py-3 px-4">Reappearance Cycle</th>
                    <th className="text-left py-3 px-4">Job Post Time</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredJobs?.map((job: any) => (
                    <tr
                      key={job._id || job.id}
                      className="border-b hover:bg-muted/50 cursor-pointer"
                      onClick={() => handleJobClick(job)}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback>
                              {job?.postedBy?.name
                                ?.split(" ")
                                .map((n: any) => n[0])
                                .join("")
                                .toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium">
                            {job?.postedBy?.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium text-primary hover:underline cursor-pointer">
                          {job.title}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant="outline"
                          className="text-xs font-normal"
                        >
                          <Clock className="w-3 h-3 mr-1" />
                          Every {reappearanceIntervalHours}{" "}
                          {reappearanceIntervalHours === 1 ? "hr" : "hrs"}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {job.createdAt
                          ? new Date(job.createdAt).toLocaleString()
                          : "N/A"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {filteredJobs?.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Jobs Found</h3>
            <p className="text-muted-foreground">
              No jobs match your current search criteria. Try adjusting your
              filters.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Job Details Modal */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>{selectedJob?.title}</span>
              {selectedJob && getDifficultyBadge(selectedJob.difficulty)}
            </DialogTitle>
            <DialogDescription>
              Posted by {selectedJob?.postedBy?.name} •{" "}
              {selectedJob?.createdAt
                ? new Date(selectedJob?.createdAt).toLocaleString()
                : "N/A"}{" "}
              <span className="block mt-2 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded px-2.5 py-1.5">
                Cooldown: This job will reappear every{" "}
                {reappearanceIntervalHours}{" "}
                {reappearanceIntervalHours === 1 ? "hour" : "hours"} from your
                submission time.
              </span>
              <p className=" text-lg mt-2 text-black">
                আমি সততার সাথে নির্দেশনা অনুযায়ী কাজ সম্পন্ন করব, অন্যথায়
                কর্তৃপক্ষের সিদ্ধান্তে ব্যান বা ব্লক প্রযোজ্য হবে।
              </p>
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={handleRejectJob}
              className="flex-1"
            >
              No, Cancel
            </Button>
            <Button onClick={handleAcceptJob} className="flex-1">
              <CheckCircle className="w-4 h-4 mr-2" />
              Yes, Start Job
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Workplace;

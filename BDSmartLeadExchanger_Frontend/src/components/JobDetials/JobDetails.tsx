"use client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CardSkeleton, FormSkeleton } from "@/components/ui/skeletons";
import { getCurrentUser } from "@/services/authService";
import { getWorkPlace } from "@/services/jobService";
import { createSubmission } from "@/services/JobSubmission";
import { getPlatformSettings } from "@/services/settingsService";
import { ArrowLeft, Camera, Clock, Loader2, Users } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { uploadImageToCloudinary } from "../share/clodinaryUpload";

type SinglePageProps = {
  jobId: string;
};
const SinglePage = ({ jobId }: SinglePageProps) => {
  const [loading, setLoading] = useState(false);
  // const { user, isLoading } = useUser();
  const [user, setUser] = useState<any>(null);

  const [isLoadingJob, setIsLoadingJob] = useState(true);
  const navigate = useRouter();
  const [job, setJob] = useState<any | null>(null);
  const [maxScreenshots, setMaxScreenshots] = useState<number>(4);
  const [reappearanceIntervalHours, setReappearanceIntervalHours] =
    useState<number>(24);
  const [screenshotFiles, setScreenshotFiles] = useState<
    Record<number, File | null>
  >({});

  useEffect(() => {
    const fetchUser = async () => {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
    };
    fetchUser();
  }, []);
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setIsLoadingJob(true);
        const [res, settingsRes] = await Promise.all([
          getWorkPlace(),
          getPlatformSettings(),
        ]);
        const foundJob = res?.data?.find((j: any) => j?._id === jobId);
        setJob(foundJob || null);
        if (settingsRes?.success && settingsRes?.data) {
          setMaxScreenshots(settingsRes.data.maxScreenshots ?? 4);
          setReappearanceIntervalHours(
            settingsRes.data.reappearanceIntervalHours ?? 24
          );
        }
      } catch (error) {
        console.error("Error fetching workplace jobs");
      } finally {
        setIsLoadingJob(false);
      }
    };
    fetchJobs();
  }, [jobId]);

  const handleScreenshotFileChange = (index: number, file: File | null) => {
    setScreenshotFiles((prev) => ({ ...prev, [index]: file }));
  };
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

  if (isLoadingJob || !user?.email) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" onClick={() => navigate.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </div>
        <CardSkeleton showHeader={true} />
        <FormSkeleton />
      </div>
    );
  }

  if (!job) {
    return null;
  }
  const activeScreenshotTitles: string[] = (job?.screenshotTitles || []).slice(
    0,
    maxScreenshots
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!jobId) {
      toast.error("Invalid job id");
      return;
    }

    try {
      setLoading(true);

      // ✅ ১️⃣ Upload screenshots to Cloudinary sequentially up to active limit
      const uploadedImageUrls: string[] = [];

      for (let idx = 0; idx < activeScreenshotTitles.length; idx++) {
        const file = screenshotFiles[idx];
        if (file) {
          const url = await uploadImageToCloudinary(file);
          uploadedImageUrls.push(url);
        }
      }

      if (uploadedImageUrls.length > maxScreenshots) {
        toast.error(`Maximum ${maxScreenshots} screenshots allowed`);
        setLoading(false);
        return;
      }

      // ✅ ২️⃣ Create payload
      const payload = {
        status: "submitted",
        screenshots: uploadedImageUrls,
      };
      const res = await createSubmission(jobId, payload);
      console.log(res, "res after submission");
      if (res?.success) {
        toast.success("✅ Job submitted successfully!");
        navigate.push("/user/dashboard/workplace");
        setLoading(false);
      } else {
        toast.error(res?.message || "❌ Submission failed!");
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      toast.error("❌ Something went wrong!");
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate.push("/user/dashboard/workplace")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Workplace
          </Button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
              {job.title}
            </h1>
            <p className="text-muted-foreground mt-1">
              Complete this job and submit your work
            </p>
          </div>
        </div>
        {getDifficultyBadge(job.difficulty)}
      </div>

      {/* Job Information Card */}
      <Card className="border-info/20 bg-info/5">
        <CardContent className="p-4 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Posted by</p>
                <p className="font-semibold">{job.postedBy.name}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Clock className="w-5 h-5 text-blue-700" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Reappearance Cycle
                </p>
                <p className="font-semibold">
                  Every {reappearanceIntervalHours}{" "}
                  {reappearanceIntervalHours === 1 ? "hour" : "hours"} after
                  submission
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <Camera className="w-5 h-5 text-emerald-700" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Screenshot Limit
                </p>
                <p className="font-semibold">
                  Up to {maxScreenshots} screenshots
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Job Rules Section */}
      <Card className="border-info/20 bg-info/5">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-info">
            {job?.title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold mb-3">
                প্রফেশনাল থেকে প্রত্যাশিত কাজসমূহ
              </h4>
              <p className="text-sm text-muted-foreground mb-4">
                অপনাদি সঠিক ভাবে কাজটি করুন। আমি ও সঠিক ভাবে আপনার কাজটি করবো।
              </p>
            </div>

            <div className="space-y-3">
              {job?.description
                ?.split("\n")
                .filter((line: any) => line.trim() !== "")
                .map((line: string, idx: number) => (
                  <div key={idx} className="flex items-start space-x-3">
                    <div className="w-4 h-4 bg-success rounded-sm flex-shrink-0 mt-0.5"></div>
                    <p className="text-sm">{line}</p>
                  </div>
                ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        {/* Work URL Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">কাজের লিঙ্ক (কপি)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-3 p-3 bg-muted rounded-lg">
              {user.email &&
              job?.postedBy?.email?.toLowerCase() ===
                user?.email?.toLowerCase() ? (
                <button>This is your Own Work (এটি আপনার নিজস্ব কাজ)</button>
              ) : (
                <>
                  <span className="font-mono text-sm">
                    {job?.jobUrl || "No URL provided"}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (job?.jobUrl) {
                        navigator.clipboard.writeText(job.jobUrl);
                        toast.success("URL কপি করা হয়েছে!");
                      }
                    }}
                  >
                    📋 Copy
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
        {/* Job Completion Form */}
        <Card>
          <CardContent className="space-y-6 pt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                {activeScreenshotTitles.map((title: string, idx: number) => (
                  <div key={idx} className="space-y-2 border p-4 rounded-lg">
                    <p className="text-sm font-medium">
                      {idx + 1}. {title}
                    </p>

                    {/* File input */}
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        handleScreenshotFileChange(
                          idx,
                          e.target.files?.[0] || null
                        )
                      }
                      className="w-full"
                    />
                  </div>
                ))}
                {job?.thumbnail && (
                  <div className="w-full aspect-video relative rounded-lg overflow-hidden">
                    <Image
                      src={job.thumbnail}
                      alt="Job Thumbnail"
                      fill
                      style={{ objectFit: "cover" }}
                      className="rounded-lg"
                    />
                  </div>
                )}
              </div>

              {/* Submit button */}
              <div className="flex justify-center pt-6">
                <Button
                  disabled={loading}
                  type="submit"
                  className="px-12 py-3 bg-primary hover:bg-primary/90 w-full flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Job"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SinglePage;

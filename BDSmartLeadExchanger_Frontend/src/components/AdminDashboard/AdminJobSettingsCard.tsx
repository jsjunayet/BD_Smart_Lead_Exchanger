"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  getPlatformSettings,
  updatePlatformSettings,
} from "@/services/settingsService";
import { Camera, Clock, Loader2, Save, Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const COOLDOWN_OPTIONS = [24, 12, 8, 5, 3, 2, 1] as const;
const SCREENSHOT_LIMIT_OPTIONS = [4, 5, 6, 10, 15, 20] as const;

interface AdminJobSettingsCardProps {
  onSettingsUpdated?: (settings: {
    reappearanceIntervalHours: number;
    maxScreenshots: number;
  }) => void;
}

export default function AdminJobSettingsCard({
  onSettingsUpdated,
}: AdminJobSettingsCardProps) {
  const [reappearanceIntervalHours, setReappearanceIntervalHours] =
    useState<number>(24);
  const [maxScreenshots, setMaxScreenshots] = useState<number>(4);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        setLoading(true);
        const res = await getPlatformSettings();
        if (res?.success && res?.data) {
          setReappearanceIntervalHours(
            res.data.reappearanceIntervalHours ?? 24
          );
          setMaxScreenshots(res.data.maxScreenshots ?? 4);
        }
      } catch (error) {
        console.error("Failed to fetch platform settings:", error);
      } finally {
        setLoading(false);
      }
    };
    loadSettings();
  }, []);

  const handleSave = async () => {
    try {
      setSaving(true);
      const res = await updatePlatformSettings({
        reappearanceIntervalHours,
        maxScreenshots,
      });

      if (res?.success && res?.data) {
        setReappearanceIntervalHours(res.data.reappearanceIntervalHours);
        setMaxScreenshots(res.data.maxScreenshots);
        onSettingsUpdated?.(res.data);
        toast.success("Platform job settings updated successfully!");
      } else {
        toast.error(res?.message || "Failed to update settings");
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to update settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center space-x-2">
            <Settings className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">
              Workplace &amp; Job Settings
            </CardTitle>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="text-xs">
              <Clock className="h-3 w-3 mr-1" />
              Reappears: {reappearanceIntervalHours}h
            </Badge>
            <Badge variant="outline" className="text-xs">
              <Camera className="h-3 w-3 mr-1" />
              Max Screenshots: {maxScreenshots}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse">
            <div className="h-16 bg-muted rounded-md" />
            <div className="h-16 bg-muted rounded-md" />
            <div className="h-10 bg-muted rounded-md self-end" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="space-y-2">
              <Label
                htmlFor="cooldown-interval-select"
                className="flex items-center gap-1.5 text-sm font-medium"
              >
                <Clock className="h-4 w-4 text-muted-foreground" />
                Job Re-appearance Cooldown (Hours)
              </Label>
              <select
                id="cooldown-interval-select"
                value={reappearanceIntervalHours}
                onChange={(e) =>
                  setReappearanceIntervalHours(Number(e.target.value))
                }
                className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {COOLDOWN_OPTIONS.map((hours) => (
                  <option key={hours} value={hours}>
                    {hours} {hours === 1 ? "Hour" : "Hours"}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="max-screenshots-select"
                className="flex items-center gap-1.5 text-sm font-medium"
              >
                <Camera className="h-4 w-4 text-muted-foreground" />
                Allowed Screenshot Limit
              </Label>
              <select
                id="max-screenshots-select"
                value={maxScreenshots}
                onChange={(e) => setMaxScreenshots(Number(e.target.value))}
                className="w-full px-3 py-2 border border-input rounded-md bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {SCREENSHOT_LIMIT_OPTIONS.map((count) => (
                  <option key={count} value={count}>
                    {count} Screenshots
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Button
                onClick={handleSave}
                disabled={saving}
                className="w-full"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Save Settings
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}


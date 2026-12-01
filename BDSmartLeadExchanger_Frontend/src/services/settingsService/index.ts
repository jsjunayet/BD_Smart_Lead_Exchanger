"use server";
import { revalidateTag } from "next/cache";
import { cookies } from "next/headers";

export interface PlatformSettingsData {
  reappearanceIntervalHours: number;
  maxScreenshots: number;
}

export const getPlatformSettings = async (): Promise<{
  success: boolean;
  data?: PlatformSettingsData;
  message?: string;
}> => {
  const token = (await cookies()).get("accessToken")?.value;
  if (!token) {
    return {
      success: false,
      data: { reappearanceIntervalHours: 24, maxScreenshots: 4 },
      message: "Unauthorized",
    };
  }

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/settings`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
      next: {
        tags: ["settings"],
      },
    });

    const data = await res.json();
    return data;
  } catch (error: any) {
    return {
      success: false,
      data: { reappearanceIntervalHours: 24, maxScreenshots: 4 },
      message: error?.message || "Failed to fetch settings",
    };
  }
};

export const updatePlatformSettings = async (
  payload: Partial<PlatformSettingsData>
): Promise<{
  success: boolean;
  data?: PlatformSettingsData;
  message?: string;
}> => {
  const token = (await cookies()).get("accessToken")?.value;
  if (!token) {
    throw new Error("User is not authenticated");
  }

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/settings`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const result = await res.json();
    revalidateTag("settings");
    revalidateTag("jobs");
    return result;
  } catch (error: any) {
    throw new Error(error?.message || "Failed to update settings");
  }
};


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
    return { success: false, message: "User is not authenticated" };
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

    const text = await res.text();
    let result: any = {};
    try {
      result = text ? JSON.parse(text) : {};
    } catch {
      result = { message: text || `Request failed (${res.status})` };
    }

    if (!res.ok) {
      return {
        success: false,
        message: result?.message || `Failed to update settings (${res.status})`,
      };
    }

    revalidateTag("settings");
    revalidateTag("jobs");
    return result;
  } catch (error: any) {
    return {
      success: false,
      message: error?.message || "Failed to update settings",
    };
  }
};


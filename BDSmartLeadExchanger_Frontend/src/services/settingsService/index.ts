import { getAccessToken } from "@/lib/getAccessToken";

export interface PlatformSettingsData {
  reappearanceIntervalHours: number;
  maxScreenshots: number;
}

const getBaseApi = () => process.env.NEXT_PUBLIC_BASE_API || "";

const parseJsonSafe = async (res: Response) => {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
};

export const getPlatformSettings = async (): Promise<{
  success: boolean;
  data?: PlatformSettingsData;
  message?: string;
}> => {
  const token = getAccessToken();
  if (!token) {
    return {
      success: false,
      data: { reappearanceIntervalHours: 24, maxScreenshots: 4 },
      message: "Unauthorized",
    };
  }

  try {
    const res = await fetch(`${getBaseApi()}/settings`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
      credentials: "include",
    });

    const data = await parseJsonSafe(res);
    if (!res.ok) {
      return {
        success: false,
        data: { reappearanceIntervalHours: 24, maxScreenshots: 4 },
        message: data?.message || `Failed to fetch settings (${res.status})`,
      };
    }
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
  const token = getAccessToken();
  if (!token) {
    return { success: false, message: "User is not authenticated" };
  }

  try {
    const res = await fetch(`${getBaseApi()}/settings`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(payload),
    });

    const result = await parseJsonSafe(res);
    if (!res.ok) {
      return {
        success: false,
        message: result?.message || `Failed to update settings (${res.status})`,
      };
    }

    return result;
  } catch (error: any) {
    return {
      success: false,
      message: error?.message || "Failed to update settings",
    };
  }
};

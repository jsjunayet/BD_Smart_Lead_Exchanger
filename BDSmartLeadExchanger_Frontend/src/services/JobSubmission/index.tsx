import { getAccessToken } from "@/lib/getAccessToken";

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

export const getAllSubmission = async () => {
  const token = getAccessToken();
  try {
    const res = await fetch(`${getBaseApi()}/submition/get-all-submittion`, {
      method: "GET",
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      cache: "no-store",
      credentials: "include",
    });

    return await parseJsonSafe(res);
  } catch (error: any) {
    return { success: false, data: [], message: error?.message || "Failed to fetch submissions" };
  }
};

export const getOwnSubmission = async () => {
  const token = getAccessToken();
  if (!token) {
    return { success: false, data: [], message: "User is not authenticated" };
  }

  try {
    const res = await fetch(`${getBaseApi()}/submition/get-own-submittion`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
      credentials: "include",
    });

    return await parseJsonSafe(res);
  } catch (error: any) {
    return { success: false, data: [], message: error?.message || "Failed to fetch own submissions" };
  }
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const createSubmission = async (
  id: string,
  formdata: any,
): Promise<any> => {
  const token = getAccessToken();
  if (!token) {
    return { success: false, message: "User is not authenticated" };
  }

  try {
    const res = await fetch(`${getBaseApi()}/submition/jobSubmit/${id}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(formdata),
    });
    const result = await parseJsonSafe(res);
    if (!res.ok) {
      return {
        success: false,
        message: result?.message || `Failed to submit job (${res.status})`,
      };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Something went wrong" };
  }
};

export const deletedSubmissionForAdmin = async (days: number): Promise<any> => {
  const token = getAccessToken();
  if (!token) {
    return { success: false, message: "User is not authenticated" };
  }

  try {
    const res = await fetch(
      `${getBaseApi()}/submition/admin/job-submissions/cleanup?days=${days}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
      },
    );

    const result = await parseJsonSafe(res);
    if (!res.ok) {
      return {
        success: false,
        message: result?.message || `Failed to delete submission (${res.status})`,
      };
    }

    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Something went wrong" };
  }
};

export const ApprovedOrRejectSubmission = async (
  id: string,
  data: any,
): Promise<any> => {
  const token = getAccessToken();
  if (!token) {
    return { success: false, message: "User is not authenticated" };
  }

  try {
    const res = await fetch(`${getBaseApi()}/submition/review/${id}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ action: data }),
    });
    const result = await parseJsonSafe(res);
    if (!res.ok) {
      return {
        success: false,
        message: result?.message || `Failed to review submission (${res.status})`,
      };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Something went wrong" };
  }
};

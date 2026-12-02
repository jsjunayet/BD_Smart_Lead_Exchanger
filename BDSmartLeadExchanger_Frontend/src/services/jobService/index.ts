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

// get all posts (Admin)
export const getAlljobs = async () => {
  const token = getAccessToken();
  if (!token) {
    return { success: false, data: [], message: "User is not authenticated" };
  }

  try {
    const res = await fetch(`${getBaseApi()}/job/get-all`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
      credentials: "include",
    });

    const data = await parseJsonSafe(res);
    return data;
  } catch (error: any) {
    return { success: false, data: [], message: error?.message || "Failed to fetch jobs" };
  }
};

export const getAllDataDashbaord = async () => {
  const token = getAccessToken();
  if (!token) {
    return { success: false, message: "User is not authenticated" };
  }

  try {
    const res = await fetch(`${getBaseApi()}/dashboard/stats`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
      credentials: "include",
    });

    const data = await parseJsonSafe(res);
    return data;
  } catch (error: any) {
    return { success: false, message: error?.message || "Failed to fetch dashboard stats" };
  }
};

export const getWorkPlace = async () => {
  const token = getAccessToken();
  if (!token) {
    return { success: false, data: [], message: "User is not authenticated" };
  }

  try {
    const res = await fetch(`${getBaseApi()}/job/get-workplace`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
      credentials: "include",
    });

    const data = await parseJsonSafe(res);
    return data;
  } catch (error: any) {
    return { success: false, data: [], message: error?.message || "Failed to fetch workplace jobs" };
  }
};

export const getOwnjobs = async () => {
  const token = getAccessToken();
  if (!token) {
    return { success: false, data: [], message: "User is not authenticated" };
  }

  try {
    const res = await fetch(`${getBaseApi()}/job/get-own`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
      credentials: "include",
    });

    const data = await parseJsonSafe(res);
    return data;
  } catch (error: any) {
    return { success: false, data: [], message: error?.message || "Failed to fetch own jobs" };
  }
};

// create post
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const createjobs = async (formdata: any): Promise<any> => {
  const token = getAccessToken();
  if (!token) {
    return { success: false, message: "User is not authenticated" };
  }

  try {
    const res = await fetch(`${getBaseApi()}/job/jobPost`, {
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
        message: result?.message || `Failed to create job (${res.status})`,
        errorSources: result?.errorSources,
      };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Something went wrong" };
  }
};

export const Updatejobs = async (id: string, formdata: any): Promise<any> => {
  const token = getAccessToken();
  if (!token) {
    return { success: false, message: "User is not authenticated" };
  }

  try {
    const res = await fetch(`${getBaseApi()}/job/jobEdit/${id}`, {
      method: "PATCH",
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
        message: result?.message || `Failed to update job (${res.status})`,
      };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Something went wrong" };
  }
};

export const deletedSubmission = async (id: string): Promise<any> => {
  const token = getAccessToken();
  if (!token) {
    return { success: false, message: "User is not authenticated" };
  }

  try {
    const res = await fetch(`${getBaseApi()}/submition/get-Job-deleted/job/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      credentials: "include",
    });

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

export const ApprovedOrRejectJobs = async (
  id: string,
  data: any
): Promise<any> => {
  const token = getAccessToken();
  if (!token) {
    return { success: false, message: "User is not authenticated" };
  }

  try {
    const res = await fetch(`${getBaseApi()}/job/action/${id}`, {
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
        message: result?.message || `Failed to update job status (${res.status})`,
      };
    }
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Something went wrong" };
  }
};

export const deleteJobByAdmin = async (id: string): Promise<any> => {
  const token = getAccessToken();
  if (!token) {
    return { success: false, message: "User is not authenticated" };
  }

  try {
    const res = await fetch(`${getBaseApi()}/job/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      credentials: "include",
    });

    const result = await parseJsonSafe(res);
    if (!res.ok) {
      return {
        success: false,
        message: result?.message || `Failed to delete job (${res.status})`,
      };
    }

    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Something went wrong" };
  }
};

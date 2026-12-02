"use server";
import { revalidateTag } from "next/cache";
import { cookies } from "next/headers";

//  get all posts
export const getAlljobs = async () => {
  const token = (await cookies()).get("accessToken")!.value;

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/job/get-all`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
      next: {
        tags: ["jobs"],
      },
    });

    const data = await res.json();
    return data;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    return Error(error.message);
  }
};
export const getAllDataDashbaord = async () => {
  const token = (await cookies()).get("accessToken")!.value;

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_API}/dashboard/stats`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
        next: {
          tags: ["jobs"],
        },
      }
    );

    const data = await res.json();
    return data;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    return Error(error.message);
  }
};
export const getWorkPlace = async () => {
  const token = (await cookies()).get("accessToken")!.value;

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_API}/job/get-workplace`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
        next: {
          tags: ["jobs"],
        },
      }
    );

    const data = await res.json();
    return data;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    return Error(error.message);
  }
};
export const getOwnjobs = async () => {
  const token = (await cookies()).get("accessToken")!.value;

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/job/get-own`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
      next: {
        tags: ["jobs"],
      },
    });

    const data = await res.json();
    return data;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    return Error(error.message);
  }
};
// create post
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const createjobs = async (formdata: any): Promise<any> => {
  const token = (await cookies()).get("accessToken")?.value;
  if (!token) {
    return { success: false, message: "User is not authenticated" };
  }

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/job/jobPost`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json", // ✅ only for JSON
      },
      body: JSON.stringify(formdata),
    });
    const text = await res.text();
    const result = text ? JSON.parse(text) : { success: res.ok };
    if (res.ok) revalidateTag("jobs");
    return result;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    return { success: false, message: error?.message || "Something went wrong" };
  }
};

export const Updatejobs = async (id: string, formdata: any): Promise<any> => {
  const token = (await cookies()).get("accessToken")?.value;
  if (!token) {
    return { success: false, message: "User is not authenticated" };
  }

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_API}/job/jobEdit/${id}`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formdata),
      }
    );
    const text = await res.text();
    const result = text ? JSON.parse(text) : { success: res.ok };
    if (res.ok) revalidateTag("jobs");
    return result;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    return { success: false, message: error?.message || "Something went wrong" };
  }
};
export const deletedSubmission = async (id: string): Promise<any> => {
  const token = (await cookies()).get("accessToken")?.value;

  if (!token) {
    return { success: false, message: "User is not authenticated" };
  }

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_API}/submition/get-Job-deleted/job/${id}`,
      {
        method: "DELETE", // এখানে DELETED নয়, DELETE ব্যবহার করতে হবে
        headers: {
          Authorization: `Bearer ${token}`, // Bearer token সাধারণ practice
        },
      }
    );

    const text = await res.text();
    const result = text ? JSON.parse(text) : {};

    if (!res.ok) {
      return {
        success: false,
        message: result?.message || "Failed to delete submission",
      };
    }

    revalidateTag("jobs");
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Something went wrong" };
  }
};
export const ApprovedOrRejectJobs = async (
  id: string,
  data: any
): Promise<any> => {
  const token = (await cookies()).get("accessToken")?.value;
  if (!token) {
    return { success: false, message: "User is not authenticated" };
  }

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_API}/job/action/${id}`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action: data }),
      }
    );
    const text = await res.text();
    const result = text ? JSON.parse(text) : { success: res.ok };
    if (res.ok) revalidateTag("jobs");
    return result;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    return { success: false, message: error?.message || "Something went wrong" };
  }
};

export const deleteJobByAdmin = async (id: string): Promise<any> => {
  const token = (await cookies()).get("accessToken")?.value;

  if (!token) {
    return { success: false, message: "User is not authenticated" };
  }

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_API}/job/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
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
        message: result?.message || `Failed to delete job (${res.status})`,
      };
    }

    revalidateTag("jobs");
    revalidateTag("Submission");
    return result;
  } catch (error: any) {
    return { success: false, message: error?.message || "Something went wrong" };
  }
};

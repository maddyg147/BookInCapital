import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  console.log(`Making ${method} request to ${url}`);
  
  let body: string | undefined;
  
  if (data) {
    try {
      body = JSON.stringify(data);
      const bodySizeMB = (body.length / 1024 / 1024).toFixed(2);
      console.log(`Request body size: ${bodySizeMB} MB`);
      
      // Warn about large payloads
      if (body.length > 10 * 1024 * 1024) {
        console.warn(`WARNING: Very large payload (${bodySizeMB} MB)`);
      }
    } catch (error) {
      console.error("Error stringifying request data:", error);
      throw new Error("Failed to process request data: " + (error instanceof Error ? error.message : String(error)));
    }
  }
  
  try {
    // Extract URL parameters
    const urlObj = new URL(url, window.location.origin);
    
    // For server fetch, we need to recreate the proper URL
    const fetchUrl = urlObj.pathname + urlObj.search;
    
    const res = await fetch(fetchUrl, {
      method,
      headers: data ? { 
        "Content-Type": "application/json",
        "Accept": "application/json"
      } : {},
      body,
      credentials: "include",
    });

    // Log the response status
    console.log(`Response status for ${url}: ${res.status}`);
    
    try {
      await throwIfResNotOk(res);
      return res;
    } catch (error) {
      console.error(`API request error for ${url}:`, error);
      throw error;
    }
  } catch (networkError) {
    console.error(`Network error for ${url}:`, networkError);
    throw new Error("Network error: " + (networkError instanceof Error ? networkError.message : String(networkError)));
  }
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    let url = queryKey[0] as string;
    
    // Check if directAdmin flag is present in the queryKey array
    if (queryKey.length > 1 && queryKey[1] === true) {
      // Add directAdmin=true to the URL parameters
      url = `${url}${url.includes('?') ? '&' : '?'}directAdmin=true`;
    }
    
    // Extract URL parameters to use pathname + search
    const urlObj = new URL(url, window.location.origin);
    const fetchUrl = urlObj.pathname + urlObj.search;
    
    const res = await fetch(fetchUrl, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes cache
      gcTime: 10 * 60 * 1000, // 10 minutes garbage collection
      retry: 1,
    },
    mutations: {
      retry: false,
    },
  },
});

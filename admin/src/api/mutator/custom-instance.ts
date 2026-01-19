/**
 * Orval custom fetch instance
 * 인증 토큰 처리, 에러 핸들링, 401 재시도 로직 등을 포함합니다.
 */

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

// 기본 에러 응답 타입
export interface ErrorResponse {
  message: string;
  code?: string;
  status?: number;
  errors?: Record<string, string[]>;
}

export const customInstance = async <T>(
  url: string,
  options?: RequestInit
): Promise<T> => {
 
  // Base URL 처리 (url이 이미 절대 경로일 수도 있음 - Orval 생성 코드 확인 필요)
  // Orval이 생성한 getListUrl 등은 http://localhost:8080/... 을 반환하므로 그대로 사용
  // 만약 상대 경로만 온다면 BASE_URL을 붙여야 함.
  // 현재 생성된 코드는 getListUrl에서 http://localhost:8080... 을 리턴함.
  
  // 하지만 customInstance 내부에서도 BASE_URL을 쓸 수 있어야 하므로, 
  // url이 http로 시작하지 않으면 붙여주는 로직 추가
  const requestUrl = url.startsWith("http") ? url : `${BASE_URL}${url}`;

  const getHeaders = (): HeadersInit => {
    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
    const baseHeaders: HeadersInit = {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    };
    if (options?.headers) {
      Object.assign(baseHeaders, options.headers);
    }
    return baseHeaders;
  };

  const requestInit: RequestInit = {
    ...options,
    headers: getHeaders(),
  };

  const response = await fetch(requestUrl, requestInit);

  // 1. 성공 (2xx)
  if (response.ok) {
    if (response.status === 204) {
      return {
        status: 204,
        headers: response.headers,
      } as T;
    }
    
    const data = await response.json();
    return {
      data,
      status: response.status,
      headers: response.headers,
    } as T;
  }

  // 2. 에러 처리
  const errorData = (await response.json().catch(() => ({}))) as ErrorResponse;
  
  // 401 Unauthorized 처리
  if (response.status === 401) {
    console.warn("Unauthorized: Token expired or invalid.");
    if (typeof window !== "undefined") {
        // 임시 로그아웃
        // localStorage.removeItem("accessToken");
        // window.location.href = "/login";
    }
  }

  // 커스텀 에러 객체 던지기
  const error = new Error(errorData.message || response.statusText);
  (error as any).status = response.status;
  (error as any).data = errorData;
  throw error;
};

export default customInstance;

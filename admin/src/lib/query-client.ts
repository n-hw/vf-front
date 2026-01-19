import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1, // API 실패 시 1회만 재시도 (기본값 3은 개발 시 불편할 수 있음)
      staleTime: 1000 * 60 * 5, // 5분간 데이터 캐싱 (필요에 따라 조정)
      refetchOnWindowFocus: false, // 윈도우 포커스 시 자동 재요청 방지
    },
  },
});

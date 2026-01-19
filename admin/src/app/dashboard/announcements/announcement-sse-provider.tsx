"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getListQueryKey, getGetQueryKey } from "@/api/generated/announcement/announcement";

interface AnnouncementStatusEvent {
    id: string;
    analysisStatus: string;
    analysisFailureReason: string | null;
}

// Heartbeat 타임아웃 (서버 30초 간격 + 여유 시간)
const HEARTBEAT_TIMEOUT_MS = 45000;

// 브라우저 탭별 고유 ID 생성 (세션 동안 유지)
function getClientId(): string {
    const storageKey = 'sse-client-id';
    let clientId = sessionStorage.getItem(storageKey);
    if (!clientId) {
        clientId = `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
        sessionStorage.setItem(storageKey, clientId);
    }
    return clientId;
}

export function AnnouncementSSEProvider({ children }: { children: React.ReactNode }) {
    const queryClient = useQueryClient();
    const clientIdRef = useRef<string | null>(null);

    useEffect(() => {
        // 클라이언트 ID 초기화 (브라우저에서만)
        if (!clientIdRef.current) {
            clientIdRef.current = getClientId();
        }
        const clientId = clientIdRef.current;

        const eventSourceRef = { current: null as EventSource | null };
        const retryTimeoutRef = { current: null as NodeJS.Timeout | null };
        const heartbeatTimeoutRef = { current: null as NodeJS.Timeout | null };
        let retryCount = 0;
        let isUnmounted = false;

        // Heartbeat 타임아웃 리셋 (연결 상태 감시)
        const resetHeartbeatTimeout = () => {
            if (heartbeatTimeoutRef.current) {
                clearTimeout(heartbeatTimeoutRef.current);
            }
            heartbeatTimeoutRef.current = setTimeout(() => {
                if (isUnmounted) return;
                console.warn('[SSE] Heartbeat timeout - reconnecting...');
                if (eventSourceRef.current) {
                    eventSourceRef.current.close();
                    eventSourceRef.current = null;
                }
                connect();
            }, HEARTBEAT_TIMEOUT_MS);
        };

        const cleanup = () => {
            if (eventSourceRef.current) {
                console.log('[SSE] Closing connection (cleanup)');
                eventSourceRef.current.close();
                eventSourceRef.current = null;
            }
            if (retryTimeoutRef.current) {
                clearTimeout(retryTimeoutRef.current);
                retryTimeoutRef.current = null;
            }
            if (heartbeatTimeoutRef.current) {
                clearTimeout(heartbeatTimeoutRef.current);
                heartbeatTimeoutRef.current = null;
            }
        };

        const connect = () => {
            if (isUnmounted) return;

            // 이미 연결된 상태라면 중복 연결 방지
            if (eventSourceRef.current?.readyState === EventSource.OPEN) {
                return;
            }

            // 기존 연결이 있다면 확실히 닫기
            cleanup();

            console.log(`[SSE] Connecting... (clientId: ${clientId}, Attempt: ${retryCount + 1})`);
            const es = new EventSource(`/api/announcements/events?clientId=${encodeURIComponent(clientId)}`);
            eventSourceRef.current = es;

            es.onopen = () => {
                console.log('[SSE] Connected');
                retryCount = 0;
                resetHeartbeatTimeout();
            };

            // Heartbeat 이벤트 처리 (연결 상태 확인)
            es.addEventListener('heartbeat', () => {
                console.debug('[SSE] Heartbeat received');
                resetHeartbeatTimeout();
            });

            es.addEventListener('announcement-status', (event) => {
                if (isUnmounted) return;
                try {
                    const data: AnnouncementStatusEvent = JSON.parse(event.data);
                    console.log('[SSE] Status update:', data);

                    queryClient.invalidateQueries({
                        queryKey: getGetQueryKey(data.id),
                        exact: false
                    });

                    const listBaseKey = getListQueryKey()[0];
                    const queries = queryClient.getQueriesData({ queryKey: [listBaseKey] });

                    queries.forEach(([queryKey, oldData]: [unknown, unknown]) => {
                        const typedOldData = oldData as { data?: { content?: Array<{ id: string }> } } | null;
                        if (!typedOldData?.data?.content) return;
                        const exists = typedOldData.data.content.some((item) => item.id === data.id);
                        if (!exists) return;

                        queryClient.setQueryData(queryKey, {
                            ...typedOldData,
                            data: {
                                ...typedOldData.data,
                                content: typedOldData.data.content.map((item) =>
                                    item.id === data.id
                                        ? { ...item, analysisStatus: data.analysisStatus, analysisFailureReason: data.analysisFailureReason }
                                        : item
                                )
                            }
                        });
                    });
                } catch (error) {
                    console.error('[SSE] Failed to parse event:', error);
                }
            });

            es.onerror = (error) => {
                console.error('[SSE] Connection Error:', error);
                es.close();
                if (eventSourceRef.current === es) {
                    eventSourceRef.current = null;
                }

                if (isUnmounted) return;

                if (retryCount >= 5) {
                    console.error('[SSE] Max retries reached.');
                    return;
                }

                retryCount++;
                const backoffDelay = retryCount * 3000;
                console.log(`[SSE] Retrying in ${backoffDelay}ms...`);
                retryTimeoutRef.current = setTimeout(connect, backoffDelay);
            };
        };

        connect();

        // 페이지 이탈(새로고침 등) 시 안전 장치
        const handleBeforeUnload = () => {
            cleanup();
        };
        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            console.log('[SSE] Unmounting SSE Provider');
            isUnmounted = true;
            window.removeEventListener('beforeunload', handleBeforeUnload);
            cleanup();
        };
    }, [queryClient]);

    return <>{children}</>;
}

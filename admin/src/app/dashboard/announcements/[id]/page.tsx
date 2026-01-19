"use client";

import { useGet } from "@/api/generated/announcement/announcement";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Calendar, MapPin, Building2, Link as LinkIcon, Sparkles } from "lucide-react";
import Link from "next/link";
import { use } from "react";
import { useParams } from "next/navigation";

import { AnnouncementActions } from "../announcement-actions";

// ... existing imports

export default function AnnouncementDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, isLoading, error } = useGet(id);

  if (isLoading) {
    return <div className="p-8 text-center">공고 상세 정보를 불러오는 중입니다...</div>;
  }

  if (error) {
    return (
      <div className="p-4 rounded-md bg-destructive/10 text-destructive">
        공고 정보를 불러오는 중 오류가 발생했습니다: {(error as Error).message}
      </div>
    );
  }

  const announcement = data?.data;

  if (!announcement) {
    return <div className="p-8 text-center">공고를 찾을 수 없습니다.</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-10">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/announcements">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h1 className="text-2xl font-bold tracking-tight truncate flex-1">
          {announcement.title}
        </h1>
        <div className="flex gap-2 items-center">
            <StatusBadge type="recruiting" status={announcement.isRecruiting} />
            <Badge variant="outline">{announcement.sourceType}</Badge>
            <StatusBadge type="analysis" status={announcement.analysisStatus} />

            <AnnouncementActions id={announcement.id} status={announcement.analysisStatus} />
        </div>
      </div>

      <div className="space-y-8">
        {/* AI Analysis Section */}
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              AI 분석 요약
            </CardTitle>
            <CardDescription>
              분석 일시: {announcement.analyzedAt ? new Date(announcement.analyzedAt).toLocaleString() : "N/A"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <span className="font-bold block mb-2 text-primary/80">한줄 요약</span>
              <p className="text-lg font-medium leading-relaxed">{announcement.analysisSummary || "요약 정보 없음"}</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="bg-background rounded-md p-4 border">
                  <span className="font-bold block mb-1 text-muted-foreground text-sm">지원 규모</span>
                  <p className="text-lg font-semibold">{announcement.analysisSupportAmount || "정보 없음"}</p>
               </div>
               <div className="bg-background rounded-md p-4 border">
                  <span className="font-bold block mb-2 text-muted-foreground text-sm">키워드</span>
                  <div className="flex flex-wrap gap-2">
                    {announcement.analysisKeywords?.map((keyword: string) => (
                      <Badge key={keyword} variant="secondary">
                        #{keyword}
                      </Badge>
                    )) || <span className="text-muted-foreground">키워드 없음</span>}
                  </div>
               </div>
            </div>
  
            {announcement.analysisFailureReason && (
               <div className="p-4 bg-destructive/10 text-destructive rounded-md border border-destructive/20">
                  <span className="font-bold block mb-1">분석 실패 사유</span>
                  <p>{announcement.analysisFailureReason}</p>
               </div>
            )}
          </CardContent>
        </Card>
  
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>기본 정보</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
             <div className="space-y-1">
                <span className="font-bold text-muted-foreground text-sm block">공고 ID</span>
                <p className="font-medium text-sm text-foreground/80 font-mono">{announcement.id}</p>
             </div>
             <div className="space-y-1">
                <span className="font-bold text-muted-foreground text-sm block">원본 ID</span>
                <p className="font-medium text-sm text-foreground/80 font-mono">{announcement.sourceId}</p>
             </div>
             <div className="md:col-span-2 space-y-1">
                <span className="font-bold text-muted-foreground text-sm block">공고명</span>
                <p className="text-lg font-medium">{announcement.title}</p>
             </div>
             <div className="space-y-1">
                <span className="font-bold text-muted-foreground text-sm block">지역</span>
                <p className="font-medium">{announcement.region || "전국"}</p>
             </div>
             <div className="space-y-1">
                <span className="font-bold text-muted-foreground text-sm block">지원 분야</span>
                <p className="font-medium">{announcement.supportCategory || "-"}</p>
             </div>
          </CardContent>
        </Card>
  
        {/* Recruitment & Dates */}
        <Card>
          <CardHeader>
              <CardTitle>모집 및 일정</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              <div className="space-y-1">
                <span className="font-bold text-muted-foreground text-sm block">모집 상태</span>
                <StatusBadge type="recruiting" status={announcement.isRecruiting} />
              </div>
               <div className="space-y-1">
                <span className="font-bold text-muted-foreground text-sm block">사업 기간</span>
                <p className="font-medium">{announcement.businessPeriod || "-"}</p>
              </div>
              <div className="space-y-1">
                <span className="font-bold text-muted-foreground text-sm block">접수 시작</span>
                <p className="font-medium">
                  {announcement.receptionStartDate}
                  {announcement.receptionStartTime && ` ${announcement.receptionStartTime}`}
                </p>
              </div>
              <div className="space-y-1">
                <span className="font-bold text-muted-foreground text-sm block">접수 마감</span>
                <p className="font-bold text-destructive">
                  {announcement.receptionEndDate || "미정"}
                  {announcement.receptionEndTime && ` ${announcement.receptionEndTime}`}
                </p>
              </div>
          </CardContent>
        </Card>
  
        {/* Target Audience */}
        <Card>
          <CardHeader>
              <CardTitle>지원 대상</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
               <div className="space-y-1">
                <span className="font-bold text-muted-foreground text-sm block mb-1">지원 대상</span>
                <p className="font-medium text-lg">{announcement.targetAudience || "-"}</p>
              </div>
               <div className="space-y-1">
                <span className="font-bold text-muted-foreground text-sm block mb-1">대상 연령</span>
                <p className="font-medium">{announcement.targetAge || "-"}</p>
              </div>
               <div className="space-y-1">
                <span className="font-bold text-muted-foreground text-sm block mb-1">상세 자격 요건</span>
                <p className="whitespace-pre-wrap text-sm leading-relaxed bg-muted/20 p-3 rounded-md border">{announcement.targetAudienceDetail || "-"}</p>
              </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-1">
                  <span className="font-bold text-muted-foreground text-sm block mb-1">우대 사항</span>
                  <p className="whitespace-pre-wrap text-sm">{announcement.preferentialCondition || "-"}</p>
                </div>
                 <div className="space-y-1">
                  <span className="font-bold text-muted-foreground text-sm block mb-1">제외 대상</span>
                  <p className="whitespace-pre-wrap text-sm text-muted-foreground">{announcement.excludedTarget || "-"}</p>
                </div>
               </div>
          </CardContent>
        </Card>
  
        {/* Organization */}
        <Card>
          <CardHeader>
              <CardTitle>기관 정보</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              <div className="space-y-1">
                <span className="font-bold text-muted-foreground text-sm block">지원 기관</span>
                <p className="font-medium">{announcement.supportOrganization || "-"}</p>
              </div>
              <div className="space-y-1">
                <span className="font-bold text-muted-foreground text-sm block">주관 기관</span>
                <p className="font-medium">{announcement.supervisingOrganization || "-"}</p>
              </div>
              <div className="space-y-1">
                <span className="font-bold text-muted-foreground text-sm block">담당 부서</span>
                <p className="font-medium">{announcement.departmentName || "-"}</p>
              </div>
              <div className="space-y-1">
                <span className="font-bold text-muted-foreground text-sm block">문의처</span>
                <p className="font-medium select-all">{announcement.contactNumber || "-"}</p>
              </div>
          </CardContent>
        </Card>
  
         {/* Links */}
         <Card>
          <CardHeader>
              <CardTitle>관련 링크</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                   <span className="font-bold text-muted-foreground text-sm w-24">원본 공고</span>
                   {announcement.detailPageUrl ? (
                      <a href={announcement.detailPageUrl} target="_blank" rel="noopener noreferrer">
                          {announcement.detailPageUrl}
                      </a>
                   ) : "-"}
              </div>
              <div className="flex items-center gap-4">
                   <span className="font-bold text-muted-foreground text-sm w-24">신청 페이지</span>
                   {announcement.applicationUrl ? (
                      <a href={announcement.applicationUrl} target="_blank" rel="noopener noreferrer">
                          {announcement.applicationUrl}
                      </a>
                   ) : "-"}
              </div>
               <div className="flex items-center gap-4">
                   <span className="font-bold text-muted-foreground text-sm w-24">안내 페이지</span>
                   {announcement.guideUrl ? (
                      <a href={announcement.guideUrl} target="_blank" rel="noopener noreferrer">
                          {announcement.guideUrl}
                      </a>
                   ) : "-"}
              </div>
          </CardContent>
        </Card>
  
        {/* Full Content */}
        <Card>
          <CardHeader>
            <CardTitle>공고 원문</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-muted/30 p-6 rounded-md whitespace-pre-wrap text-sm leading-loose max-h-[600px] overflow-y-auto border shadow-inner">
              {announcement.content}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import * as fs from "fs";
import * as path from "path";

/**
 * OpenAPI 스펙 전처리 스크립트
 * 백엔드에서 생성된 스펙의 validation 이슈를 수정하고
 * orval이 사용할 수 있는 형태로 저장합니다.
 */

// 설정: 원본 OpenAPI 스펙 경로
// - 로컬 파일: "../../stardge/build/docs/openapi.json"
// - HTTP URL도 지원하려면 fetch 로직 추가 필요
const SOURCE_PATH =
  process.env.OPENAPI_SOURCE || "../../stardge/build/docs/openapi.json";
const OUTPUT_PATH = "./src/api/openapi.json";

async function loadSpec(): Promise<Record<string, unknown>> {
  // HTTP URL인 경우
  if (SOURCE_PATH.startsWith("http://") || SOURCE_PATH.startsWith("https://")) {
    const response = await fetch(SOURCE_PATH);
    if (!response.ok) {
      throw new Error(`Failed to fetch OpenAPI spec: ${response.statusText}`);
    }
    return response.json();
  }

  // 로컬 파일인 경우
  const absolutePath = path.resolve(__dirname, "..", SOURCE_PATH);
  const content = fs.readFileSync(absolutePath, "utf-8");
  return JSON.parse(content);
}

function transformSpec(spec: Record<string, unknown>): Record<string, unknown> {
  const components = spec.components as Record<string, unknown> | undefined;
  const securitySchemes = components?.securitySchemes as
    | Record<string, unknown>
    | undefined;

  // securitySchemes에서 불필요한 'name' 필드 제거 (OpenAPI 3.1 validation 이슈)
  if (securitySchemes) {
    Object.values(securitySchemes).forEach((scheme) => {
      if (scheme && typeof scheme === "object" && "name" in scheme) {
        delete (scheme as Record<string, unknown>).name;
      }
    });
  }

  // PATCH: PagedModel 응답이 */* 로 되어있어 Blob으로 생성되는 문제 해결
  const paths = spec.paths as Record<string, any>;
  if (paths) {
    const listPath = paths["/api/announcements"];
    if (listPath && listPath.get && listPath.get.responses && listPath.get.responses["200"] && listPath.get.responses["200"].content) {
      const content = listPath.get.responses["200"].content;
      if (content["*/*"]) {
        content["application/json"] = content["*/*"];
        delete content["*/*"];
        console.log("🔧 Patched /api/announcements response media type to application/json");
      }
    }

    // PATCH: 상세 조회 API (/api/announcements/{id}) Content-Type 수정
    const detailPath = paths["/api/announcements/{id}"];
    if (detailPath && detailPath.get && detailPath.get.responses && detailPath.get.responses["200"] && detailPath.get.responses["200"].content) {
      const content = detailPath.get.responses["200"].content;
      if (content["*/*"]) {
        content["application/json"] = content["*/*"];
        delete content["*/*"];
        console.log("🔧 Patched /api/announcements/{id} response media type to application/json");
      }
    }

    // PATCH: 상세 조회 API (/api/announcements/{id}) 누락된 경우 추가
    if (!paths["/api/announcements/{id}"]) {
       paths["/api/announcements/{id}"] = {
        "get": {
          "tags": ["Announcement"],
          "summary": "공고 상세 조회",
          "operationId": "get",
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "required": true,
              "schema": { "type": "string" }
            }
          ],
          "responses": {
            "200": {
              "description": "OK",
              "content": {
                "application/json": {
                  "schema": { "$ref": "#/components/schemas/AnnouncementDetailDto" }
                }
              }
            }
          }
        }
      };
      console.log("🔧 Patched missing /api/announcements/{id} endpoint");
    }

    // PATCH: SSE 이벤트 스트림 API (/api/announcements/events) 누락된 경우 추가
    if (!paths["/api/announcements/events"]) {
        paths["/api/announcements/events"] = {
            "get": {
                "tags": ["Announcement"],
                "summary": "공고 상태 변경 이벤트 스트림 (SSE)",
                "operationId": "subscribeEvents",
                "responses": {
                    "200": {
                        "description": "OK",
                        "content": {
                            "text/event-stream": {
                                "schema": {
                                    "type": "string"
                                }
                            }
                        }
                    }
                }
            }
        };
        console.log("🔧 Patched missing /api/announcements/events endpoint");
    }
  }

  // PATCH: AnnouncementDetailDto 스키마가 없는 경우 추가
  const schemas = components?.schemas as Record<string, any>;
  if (schemas && !schemas["AnnouncementDetailDto"]) {
    schemas["AnnouncementDetailDto"] = {
      "type": "object",
      "properties": {
        "id": { "type": "string" },
        "sourceType": { "type": "string", "enum": ["KSTARTUP"] },
        "sourceId": { "type": "string" },
        "title": { "type": "string" },
        "content": { "type": "string" },
        "supportCategory": { "type": "string" },
        "region": { "type": "string" },
        "targetAudience": { "type": "string" },
        "targetAudienceDetail": { "type": "string" },
        "excludedTarget": { "type": "string" },
        "businessPeriod": { "type": "string" },
        "targetAge": { "type": "string" },
        "preferentialCondition": { "type": "string" },
        "receptionStartDate": { "type": "string", "format": "date" },
        "receptionStartTime": { "type": "string", "format": "time" },
        "receptionEndDate": { "type": "string", "format": "date" },
        "receptionEndTime": { "type": "string", "format": "time" },
        "isRecruiting": { "type": "boolean" },
        "supportOrganization": { "type": "string" },
        "supervisingOrganization": { "type": "string" },
        "departmentName": { "type": "string" },
        "contactNumber": { "type": "string" },
        "guideUrl": { "type": "string" },
        "applicationUrl": { "type": "string" },
        "detailPageUrl": { "type": "string" },
        "analysisStatus": { "type": "string", "enum": ["PENDING", "IN_PROGRESS", "COMPLETED", "FAILED"] },
        "analysisSummary": { "type": "string" },
        "analysisSupportAmount": { "type": "string" },
        "analysisKeywords": { "type": "array", "items": { "type": "string" } },
        "analyzedAt": { "type": "string", "format": "date-time" },
        "analysisFailureReason": { "type": "string" },
        "createdAt": { "type": "string", "format": "date-time" },
        "updatedAt": { "type": "string", "format": "date-time" }
      }
    };
    console.log("🔧 Patched missing AnnouncementDetailDto schema");
  }

  return spec;
}

async function main() {
  console.log(`📥 Loading OpenAPI spec from: ${SOURCE_PATH}`);
  const spec = await loadSpec();

  console.log("🔧 Transforming spec...");
  const transformedSpec = transformSpec(spec);

  // 출력 디렉토리 생성
  const outputDir = path.dirname(OUTPUT_PATH);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // 저장
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(transformedSpec, null, 2));
  console.log(`✅ Saved to: ${OUTPUT_PATH}`);
}

main().catch((error) => {
  console.error("❌ Error:", error.message);
  process.exit(1);
});

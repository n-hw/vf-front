import { defineConfig } from "orval";

// 전처리된 OpenAPI 스펙 사용 (scripts/preprocess-openapi.ts로 생성)
const OPENAPI_PATH = "./src/api/openapi.json";

export default defineConfig({
  stardge: {
    input: {
      target: OPENAPI_PATH,
    },
    output: {
      mode: "tags-split", // 태그별로 파일 분리
      target: "src/api/generated",
      schemas: "src/api/generated/model",
      client: "react-query",
      httpClient: "fetch",
      baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080",
      override: {
        mutator: {
          path: "src/api/mutator/custom-instance.ts",
          name: "customInstance",
        },
        query: {
          useQuery: true,
          useMutation: true,
          signal: true,
        },
      },
    },
    // prettier 설치 시 활성화
    // hooks: {
    //   afterAllFilesWrite: "prettier --write",
    // },
  },
});

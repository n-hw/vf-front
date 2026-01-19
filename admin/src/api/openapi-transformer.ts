/**
 * OpenAPI 스펙 전처리 transformer
 * 백엔드에서 생성된 스펙의 validation 이슈를 수정합니다.
 */
export const openapiTransformer = (
  spec: Record<string, unknown>
): Record<string, unknown> => {
  const components = spec.components as Record<string, unknown> | undefined;
  const securitySchemes = components?.securitySchemes as
    | Record<string, unknown>
    | undefined;

  // securitySchemes에서 불필요한 'name' 필드 제거
  if (securitySchemes) {
    Object.values(securitySchemes).forEach((scheme) => {
      if (scheme && typeof scheme === "object" && "name" in scheme) {
        delete (scheme as Record<string, unknown>).name;
      }
    });
  }

  return spec;
};

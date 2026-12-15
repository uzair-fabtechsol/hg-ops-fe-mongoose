// Types for the health check (GET /health), for the frontend only. This file
// has no imports and describes JSON values only, so copy it into the frontend
// project as it is. No backend code imports it. The guide is
// docs/api-integration-guides/healthApiIntegrationGuide.md.

// ============================================================================
// API 1: GET /health (Is the server up?)
// ============================================================================

// No request body, parameters, cookies or Origin header needed
export interface HealthResponse {
  status: "success";
  message: "Server is healthy";
  data: null;
}

// This file is intentionally framework-independent. Copy it directly into a
// frontend project; it has no backend imports and represents JSON values only.

// ============================================================================
// API 1: GET /health (Health Check)
// ============================================================================

export interface HealthCheckResponse {
  status: "success";
  message: "Server is healthy";
  data: null;
}

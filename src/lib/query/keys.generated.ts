// AUTO-GENERATED — do not edit by hand.
// Run `npm run gen:keys` (or `npm run gen:api` to regenerate Orval first)
// to refresh this file from src/api/endpoints/*.ts.

import {
  getGetActiveUsersQueryKey,
  getGetActiveUserByIdQueryKey,
} from "@/api/endpoints/active-users";
import {
  getGetApartmentsQueryKey,
  getGetApartmentByIdQueryKey,
} from "@/api/endpoints/apartments";
import {
  getGetAuditLogsQueryKey,
  getGetAuditLogsByBatchIdQueryKey,
  getGetAuditLogsByTraceIdQueryKey,
  getGetAuditDeadLettersQueryKey,
  getGetEntityChangeHistoryQueryKey,
} from "@/api/endpoints/audit-logs";
import {
  getGetAuthAuditLogsQueryKey,
  getGetAuthAuditLogByIdQueryKey,
} from "@/api/endpoints/auth-audit-logs";
import { getGetProfileQueryKey } from "@/api/endpoints/authentication";
import { getGetBedsQueryKey, getGetBedByIdQueryKey } from "@/api/endpoints/beds";
import { getGetBillsQueryKey, getGetBillByIdQueryKey } from "@/api/endpoints/bills";
import {
  getGetBuildingsQueryKey,
  getGetBuildingByIdQueryKey,
} from "@/api/endpoints/buildings";
import {
  getGetContractFilesQueryKey,
  getGetContractFileByIdQueryKey,
} from "@/api/endpoints/contract-files";
import {
  getGetContractTypesQueryKey,
  getGetContractTypeByIdQueryKey,
} from "@/api/endpoints/contract-types";
import {
  getGetContractsQueryKey,
  getGetContractByIdQueryKey,
} from "@/api/endpoints/contracts";
import {
  getGetDashboardSummaryQueryKey,
  getGetDashboardAnalyticsQueryKey,
  getGetDashboardIncidentAnalyticsQueryKey,
} from "@/api/endpoints/dashboard";
import {
  getGetDebtReminderPoliciesQueryKey,
  getGetDebtReminderPolicyByIdQueryKey,
} from "@/api/endpoints/debt-reminder-policies";
import {
  getGetEmailVerifyTokensQueryKey,
  getGetEmailVerifyTokenByIdQueryKey,
} from "@/api/endpoints/email-verify-tokens";
import {
  getGetFileVariantsQueryKey,
  getGetFileVariantByIdQueryKey,
} from "@/api/endpoints/file-variants";
import {
  getGetFilesQueryKey,
  getGetFileByIdQueryKey,
  getGetFileQuotaQueryKey,
  getGetFileContentQueryKey,
  getGetFileLinkQueryKey,
} from "@/api/endpoints/files";
import {
  getGetIncidentFilesQueryKey,
  getGetIncidentFileByIdQueryKey,
} from "@/api/endpoints/incident-files";
import {
  getGetIncidentTypesQueryKey,
  getGetIncidentTypeByIdQueryKey,
} from "@/api/endpoints/incident-types";
import {
  getGetIncidentsQueryKey,
  getGetIncidentByIdQueryKey,
} from "@/api/endpoints/incidents";
import {
  getGetNotificationTemplatesQueryKey,
  getGetNotificationTemplateByIdQueryKey,
} from "@/api/endpoints/notification-templates";
import {
  getGetNotificationsQueryKey,
  getGetNotificationByIdQueryKey,
  getGetUnreadNotificationCountQueryKey,
  getGetNotificationPreferencesQueryKey,
  getGetNotificationDevicesQueryKey,
} from "@/api/endpoints/notifications";
import {
  getGetPasswordResetTokensQueryKey,
  getGetPasswordResetTokenByIdQueryKey,
} from "@/api/endpoints/password-reset-tokens";
import {
  getGetPermissionsQueryKey,
  getGetPermissionByIdQueryKey,
} from "@/api/endpoints/permissions";
import {
  getGetPostsInfiniteQueryKey,
  getGetPostsQueryKey,
  getGetPostByIdQueryKey,
} from "@/api/endpoints/posts";
import {
  getGetRefreshTokenAuditLogsQueryKey,
  getGetRefreshTokenAuditLogByIdQueryKey,
} from "@/api/endpoints/refresh-token-audit-logs";
import {
  getGetResidenceExpirationAlertsQueryKey,
  getGetResidenceRecordDetailQueryKey,
  getGetResidenceRecordDashboardQueryKey,
} from "@/api/endpoints/residence-records";
import {
  getGetResidentsQueryKey,
  getGetResidentByIdQueryKey,
  getGetResidentDocumentsQueryKey,
  getGetResidentRoommatesQueryKey,
} from "@/api/endpoints/residents";
import {
  getGetRolePermissionsQueryKey,
  getGetRolePermissionByIdQueryKey,
} from "@/api/endpoints/role-permissions";
import { getGetRolesQueryKey, getGetRoleByIdQueryKey } from "@/api/endpoints/roles";
import { getGetRoomCheckoutRequestQueryKey } from "@/api/endpoints/room-checkout-requests";
import {
  getGetResidentRoommateRequestsQueryKey,
  getGetRoommateRequestDetailQueryKey,
} from "@/api/endpoints/roommate-requests";
import { getGetRoomsQueryKey, getGetRoomByIdQueryKey } from "@/api/endpoints/rooms";
import {
  getGetSchemaMigrationsQueryKey,
  getGetSchemaMigrationByIdQueryKey,
} from "@/api/endpoints/schema-migrations";
import {
  getGetSystemConfigsQueryKey,
  getGetSystemConfigByIdQueryKey,
} from "@/api/endpoints/system-configs";
import {
  getGetTechniciansQueryKey,
  getGetTechnicianByIdQueryKey,
} from "@/api/endpoints/technicians";
import {
  getGetUserAuthsQueryKey,
  getGetUserAuthByIdQueryKey,
} from "@/api/endpoints/user-auths";
import {
  getGetUserPasswordHistoriesQueryKey,
  getGetUserPasswordHistoryByIdQueryKey,
} from "@/api/endpoints/user-password-histories";
import {
  getGetUserRoleDetailsQueryKey,
  getGetUserRoleDetailByIdQueryKey,
} from "@/api/endpoints/user-role-details";
import {
  getGetUserRolesQueryKey,
  getGetUserRoleByIdQueryKey,
} from "@/api/endpoints/user-roles";
import {
  getGetUserSessionsDetailedsQueryKey,
  getGetUserSessionsDetailedByIdQueryKey,
} from "@/api/endpoints/user-sessions-detaileds";
import {
  getGetUserSessionsQueryKey,
  getGetUserSessionByIdQueryKey,
} from "@/api/endpoints/user-sessions";
import { getGetUsersQueryKey, getGetUserByIdQueryKey } from "@/api/endpoints/users";

export const queryKeys = {
  activeUsers: {
    all: ["/api/v1/active-users"] as const,
    lists: () => ["/api/v1/active-users"] as const,
    list: getGetActiveUsersQueryKey,
    detail: getGetActiveUserByIdQueryKey,
  },
  apartments: {
    all: ["/api/v1/apartments"] as const,
    lists: () => ["/api/v1/apartments"] as const,
    list: getGetApartmentsQueryKey,
    detail: getGetApartmentByIdQueryKey,
  },
  auditLogs: {
    all: ["/api/v1/audit-logs"] as const,
    lists: () => ["/api/v1/audit-logs"] as const,
    list: getGetAuditLogsQueryKey,
    byBatch: getGetAuditLogsByBatchIdQueryKey,
    byTrace: getGetAuditLogsByTraceIdQueryKey,
    deadLetters: getGetAuditDeadLettersQueryKey,
    entityHistory: getGetEntityChangeHistoryQueryKey,
  },
  authAuditLogs: {
    all: ["/api/v1/auth-audit-logs"] as const,
    lists: () => ["/api/v1/auth-audit-logs"] as const,
    list: getGetAuthAuditLogsQueryKey,
    detail: getGetAuthAuditLogByIdQueryKey,
  },
  auth: {
    profile: getGetProfileQueryKey,
  },
  beds: {
    all: ["/api/v1/beds"] as const,
    lists: () => ["/api/v1/beds"] as const,
    list: getGetBedsQueryKey,
    detail: getGetBedByIdQueryKey,
  },
  bills: {
    all: ["/api/v1/bills"] as const,
    lists: () => ["/api/v1/bills"] as const,
    list: getGetBillsQueryKey,
    detail: getGetBillByIdQueryKey,
  },
  buildings: {
    all: ["/api/v1/buildings"] as const,
    lists: () => ["/api/v1/buildings"] as const,
    list: getGetBuildingsQueryKey,
    detail: getGetBuildingByIdQueryKey,
  },
  contractFiles: {
    all: ["/api/v1/contract-files"] as const,
    lists: () => ["/api/v1/contract-files"] as const,
    list: getGetContractFilesQueryKey,
    detail: getGetContractFileByIdQueryKey,
  },
  contractTypes: {
    all: ["/api/v1/contract-types"] as const,
    lists: () => ["/api/v1/contract-types"] as const,
    list: getGetContractTypesQueryKey,
    detail: getGetContractTypeByIdQueryKey,
  },
  contracts: {
    all: ["/api/v1/contracts"] as const,
    lists: () => ["/api/v1/contracts"] as const,
    list: getGetContractsQueryKey,
    detail: getGetContractByIdQueryKey,
  },
  dashboard: {
    all: ["/api/v1/dashboard/summary"] as const,
    lists: () => ["/api/v1/dashboard/summary"] as const,
    list: getGetDashboardSummaryQueryKey,
    analytics: getGetDashboardAnalyticsQueryKey,
    incidentAnalytics: getGetDashboardIncidentAnalyticsQueryKey,
  },
  debtReminderPolicies: {
    all: ["/api/v1/debt-reminder-policies"] as const,
    lists: () => ["/api/v1/debt-reminder-policies"] as const,
    list: getGetDebtReminderPoliciesQueryKey,
    detail: getGetDebtReminderPolicyByIdQueryKey,
  },
  emailVerifyTokens: {
    all: ["/api/v1/email-verify-tokens"] as const,
    lists: () => ["/api/v1/email-verify-tokens"] as const,
    list: getGetEmailVerifyTokensQueryKey,
    detail: getGetEmailVerifyTokenByIdQueryKey,
  },
  fileVariants: {
    all: ["/api/v1/file-variants"] as const,
    lists: () => ["/api/v1/file-variants"] as const,
    list: getGetFileVariantsQueryKey,
    detail: getGetFileVariantByIdQueryKey,
  },
  files: {
    all: ["/api/v1/files"] as const,
    lists: () => ["/api/v1/files"] as const,
    list: getGetFilesQueryKey,
    detail: getGetFileByIdQueryKey,
    quota: getGetFileQuotaQueryKey,
    content: getGetFileContentQueryKey,
    link: getGetFileLinkQueryKey,
  },
  incidentFiles: {
    all: ["/api/v1/incident-files"] as const,
    lists: () => ["/api/v1/incident-files"] as const,
    list: getGetIncidentFilesQueryKey,
    detail: getGetIncidentFileByIdQueryKey,
  },
  incidentTypes: {
    all: ["/api/v1/incident-types"] as const,
    lists: () => ["/api/v1/incident-types"] as const,
    list: getGetIncidentTypesQueryKey,
    detail: getGetIncidentTypeByIdQueryKey,
  },
  incidents: {
    all: ["/api/v1/incidents"] as const,
    lists: () => ["/api/v1/incidents"] as const,
    list: getGetIncidentsQueryKey,
    detail: getGetIncidentByIdQueryKey,
  },
  notificationTemplates: {
    all: ["/api/v1/notification-templates"] as const,
    lists: () => ["/api/v1/notification-templates"] as const,
    list: getGetNotificationTemplatesQueryKey,
    detail: getGetNotificationTemplateByIdQueryKey,
  },
  notifications: {
    all: ["/api/v1/notifications"] as const,
    lists: () => ["/api/v1/notifications"] as const,
    list: getGetNotificationsQueryKey,
    detail: getGetNotificationByIdQueryKey,
    unreadCount: getGetUnreadNotificationCountQueryKey,
    preferences: getGetNotificationPreferencesQueryKey,
    devices: getGetNotificationDevicesQueryKey,
  },
  passwordResetTokens: {
    all: ["/api/v1/password-reset-tokens"] as const,
    lists: () => ["/api/v1/password-reset-tokens"] as const,
    list: getGetPasswordResetTokensQueryKey,
    detail: getGetPasswordResetTokenByIdQueryKey,
  },
  permissions: {
    all: ["/api/v1/permissions"] as const,
    lists: () => ["/api/v1/permissions"] as const,
    list: getGetPermissionsQueryKey,
    detail: getGetPermissionByIdQueryKey,
  },
  posts: {
    all: ["/api/v1/posts"] as const,
    lists: () => ["/api/v1/posts"] as const,
    listInfinite: getGetPostsInfiniteQueryKey,
    list: getGetPostsQueryKey,
    detail: getGetPostByIdQueryKey,
  },
  refreshTokenAuditLogs: {
    all: ["/api/v1/refresh-token-audit-logs"] as const,
    lists: () => ["/api/v1/refresh-token-audit-logs"] as const,
    list: getGetRefreshTokenAuditLogsQueryKey,
    detail: getGetRefreshTokenAuditLogByIdQueryKey,
  },
  residenceRecords: {
    all: ["/api/v1/residence-records/dashboard"] as const,
    lists: () => ["/api/v1/residence-records/dashboard"] as const,
    residenceExpirationAlerts: getGetResidenceExpirationAlertsQueryKey,
    detail: getGetResidenceRecordDetailQueryKey,
    list: getGetResidenceRecordDashboardQueryKey,
  },
  residents: {
    all: ["/api/v1/residents"] as const,
    lists: () => ["/api/v1/residents"] as const,
    list: getGetResidentsQueryKey,
    detail: getGetResidentByIdQueryKey,
    documents: getGetResidentDocumentsQueryKey,
    roommates: getGetResidentRoommatesQueryKey,
  },
  rolePermissions: {
    all: ["/api/v1/role-permissions"] as const,
    lists: () => ["/api/v1/role-permissions"] as const,
    list: getGetRolePermissionsQueryKey,
    detail: getGetRolePermissionByIdQueryKey,
  },
  roles: {
    all: ["/api/v1/roles"] as const,
    lists: () => ["/api/v1/roles"] as const,
    list: getGetRolesQueryKey,
    detail: getGetRoleByIdQueryKey,
  },
  roomCheckoutRequests: {
    all: ["/api/v1/room-checkout-requests"] as const,
    lists: () => ["/api/v1/room-checkout-requests"] as const,
    roomCheckoutRequest: getGetRoomCheckoutRequestQueryKey,
  },
  roommateRequests: {
    all: ["/api/v1/residents"] as const,
    lists: () => ["/api/v1/residents"] as const,
    residentRoommateRequests: getGetResidentRoommateRequestsQueryKey,
    detail: getGetRoommateRequestDetailQueryKey,
  },
  rooms: {
    all: ["/api/v1/rooms"] as const,
    lists: () => ["/api/v1/rooms"] as const,
    list: getGetRoomsQueryKey,
    detail: getGetRoomByIdQueryKey,
  },
  schemaMigrations: {
    all: ["/api/v1/schema-migrations"] as const,
    lists: () => ["/api/v1/schema-migrations"] as const,
    list: getGetSchemaMigrationsQueryKey,
    detail: getGetSchemaMigrationByIdQueryKey,
  },
  systemConfigs: {
    all: ["/api/v1/system-configs"] as const,
    lists: () => ["/api/v1/system-configs"] as const,
    list: getGetSystemConfigsQueryKey,
    detail: getGetSystemConfigByIdQueryKey,
  },
  technicians: {
    all: ["/api/v1/technicians"] as const,
    lists: () => ["/api/v1/technicians"] as const,
    list: getGetTechniciansQueryKey,
    detail: getGetTechnicianByIdQueryKey,
  },
  userAuths: {
    all: ["/api/v1/user-auths"] as const,
    lists: () => ["/api/v1/user-auths"] as const,
    list: getGetUserAuthsQueryKey,
    detail: getGetUserAuthByIdQueryKey,
  },
  userPasswordHistories: {
    all: ["/api/v1/user-password-histories"] as const,
    lists: () => ["/api/v1/user-password-histories"] as const,
    list: getGetUserPasswordHistoriesQueryKey,
    detail: getGetUserPasswordHistoryByIdQueryKey,
  },
  userRoleDetails: {
    all: ["/api/v1/user-role-details"] as const,
    lists: () => ["/api/v1/user-role-details"] as const,
    list: getGetUserRoleDetailsQueryKey,
    detail: getGetUserRoleDetailByIdQueryKey,
  },
  userRoles: {
    all: ["/api/v1/user-roles"] as const,
    lists: () => ["/api/v1/user-roles"] as const,
    list: getGetUserRolesQueryKey,
    detail: getGetUserRoleByIdQueryKey,
  },
  userSessionsDetaileds: {
    all: ["/api/v1/user-sessions-detaileds"] as const,
    lists: () => ["/api/v1/user-sessions-detaileds"] as const,
    list: getGetUserSessionsDetailedsQueryKey,
    detail: getGetUserSessionsDetailedByIdQueryKey,
  },
  userSessions: {
    all: ["/api/v1/user-sessions"] as const,
    lists: () => ["/api/v1/user-sessions"] as const,
    list: getGetUserSessionsQueryKey,
    detail: getGetUserSessionByIdQueryKey,
  },
  users: {
    all: ["/api/v1/users"] as const,
    lists: () => ["/api/v1/users"] as const,
    list: getGetUsersQueryKey,
    detail: getGetUserByIdQueryKey,
  },
} as const;

export type QueryKeyResource = keyof typeof queryKeys;

// AUTO-GENERATED — do not edit by hand.
// Run `npm run gen:keys` (or `npm run gen:api` to regenerate Orval first)
// to refresh this file from src/api/endpoints/*.ts.

import {
  getGetActiveUsersQueryKey,
  getGetActiveUserByIdQueryKey,
} from "@/api/endpoints/active-users";
import { getGetAiCapabilitiesQueryKey, getGetAiChatRequestQueryKey } from "@/api/endpoints/ai";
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
import { getGetBedsQueryKey, getGetBedByIdQueryKey } from "@/api/endpoints/bed";
import {
  getGetBillingBillsQueryKey,
  getGetBillingPaymentsQueryKey,
  getGetBillingBillQueryKey,
  getGetPropertyBillingSettingsQueryKey,
} from "@/api/endpoints/billing";
import { getGetBuildingsQueryKey, getGetBuildingByIdQueryKey } from "@/api/endpoints/building";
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
  getGetContractTimelineQueryKey,
} from "@/api/endpoints/contract";
import {
  getGetOwnerDashboardQueryKey,
  getGetAdminDashboardQueryKey,
  getGetDashboardStatusConflictsQueryKey,
  getGetTenantDashboardQueryKey,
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
  getGetFavoriteListingsQueryKey,
  getGetFavoriteStatusesQueryKey,
} from "@/api/endpoints/favorites";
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
  getGetMapAddressSuggestionsQueryKey,
  getGetMapAddressPlaceQueryKey,
} from "@/api/endpoints/maps";
import {
  getGetNotificationTemplatesQueryKey,
  getGetNotificationTemplateByIdQueryKey,
} from "@/api/endpoints/notification-templates";
import {
  getGetNotificationsQueryKey,
  getGetUnreadNotificationCountQueryKey,
  getGetNotificationHistoryQueryKey,
  getGetNotificationDevicesQueryKey,
  getGetNotificationPreferencesQueryKey,
  getGetPlatformNotificationHistoryQueryKey,
} from "@/api/endpoints/notifications";
import {
  getGetMyOwnerApplicationQueryKey,
  getGetOwnerApplicationsQueryKey,
} from "@/api/endpoints/owner-application";
import { getGetOwnerDirectoryQueryKey } from "@/api/endpoints/owner-directory";
import {
  getGetPasswordResetTokensQueryKey,
  getGetPasswordResetTokenByIdQueryKey,
} from "@/api/endpoints/password-reset-tokens";
import {
  getGetPermissionsQueryKey,
  getGetPermissionByIdQueryKey,
} from "@/api/endpoints/permissions";
import {
  getGetMyPostsQueryKey,
  getGetMyPostByIdQueryKey,
  getGetAdminPostsQueryKey,
  getGetAdminPostReviewQueueQueryKey,
  getGetAdminPostByIdQueryKey,
} from "@/api/endpoints/posts";
import {
  getGetMyPropertyInquiriesQueryKey,
  getGetPropertyInquiriesQueryKey,
} from "@/api/endpoints/property-inquiry";
import {
  getGetManagedPropertyListingsQueryKey,
  getGetManagedPropertyListingByIdQueryKey,
} from "@/api/endpoints/property-listing";
import {
  getGetPropertiesQueryKey,
  getGetPropertyByIdQueryKey,
  getGetPropertyBuildingsQueryKey,
  getGetPropertyTrashQueryKey,
} from "@/api/endpoints/property";
import {
  getGetPublicListingsQueryKey,
  getGetPublicListingBySlugQueryKey,
  getGetPublicListingMediaQueryKey,
} from "@/api/endpoints/public-listing";
import {
  getGetPublicPostsQueryKey,
  getGetPublicPostBySlugQueryKey,
  getGetPublicPostMediaQueryKey,
} from "@/api/endpoints/public-posts";
import {
  getGetRefreshTokenAuditLogsQueryKey,
  getGetRefreshTokenAuditLogByIdQueryKey,
} from "@/api/endpoints/refresh-token-audit-logs";
import {
  getGetResidenceRecordsQueryKey,
  getGetResidenceRecordByIdQueryKey,
} from "@/api/endpoints/residence-record";
import {
  getGetResidenceExpirationAlertsQueryKey,
  getGetResidenceRecordDetailQueryKey,
  getGetResidenceRecordDashboardQueryKey,
} from "@/api/endpoints/residence-records";
import {
  getGetResidentsQueryKey,
  getGetResidentByIdQueryKey,
  getGetResidentStaysQueryKey,
  getGetResidentDocumentsQueryKey,
  getGetTenantInvitationsQueryKey,
} from "@/api/endpoints/resident";
import {
  getGetRolePermissionsQueryKey,
  getGetRolePermissionByIdQueryKey,
} from "@/api/endpoints/role-permissions";
import { getGetRolesQueryKey, getGetRoleByIdQueryKey } from "@/api/endpoints/roles";
import { getGetRoomCheckoutRequestQueryKey } from "@/api/endpoints/room-checkout-requests";
import { getGetRoomsQueryKey, getGetRoomByIdQueryKey } from "@/api/endpoints/room";
import {
  getGetSchemaMigrationsQueryKey,
  getGetSchemaMigrationByIdQueryKey,
} from "@/api/endpoints/schema-migrations";
import {
  getGetSeoFooterSettingsQueryKey,
  getGetPublicSiteSettingsQueryKey,
  getGetPublicSiteSettingsOgImageQueryKey,
} from "@/api/endpoints/site-settings";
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
  ai: {
    all: ["/api/v1/ai/capabilities"] as const,
    lists: () => ["/api/v1/ai/capabilities"] as const,
    list: getGetAiCapabilitiesQueryKey,
    chatRequest: getGetAiChatRequestQueryKey,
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
  bed: {
    all: ["/api/v1/beds"] as const,
    lists: () => ["/api/v1/beds"] as const,
    list: getGetBedsQueryKey,
    detail: getGetBedByIdQueryKey,
  },
  billing: {
    all: ["/api/v1/bills"] as const,
    lists: () => ["/api/v1/bills"] as const,
    list: getGetBillingBillsQueryKey,
    payments: getGetBillingPaymentsQueryKey,
    bill: getGetBillingBillQueryKey,
    propertyBillingSettings: getGetPropertyBillingSettingsQueryKey,
  },
  building: {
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
  contract: {
    all: ["/api/v1/contracts"] as const,
    lists: () => ["/api/v1/contracts"] as const,
    list: getGetContractsQueryKey,
    detail: getGetContractByIdQueryKey,
    timeline: getGetContractTimelineQueryKey,
  },
  dashboard: {
    all: ["/api/v1/dashboard/owner"] as const,
    lists: () => ["/api/v1/dashboard/owner"] as const,
    list: getGetOwnerDashboardQueryKey,
    adminDashboard: getGetAdminDashboardQueryKey,
    statusConflicts: getGetDashboardStatusConflictsQueryKey,
    tenantDashboard: getGetTenantDashboardQueryKey,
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
  favorites: {
    all: ["/api/v1/favorites"] as const,
    lists: () => ["/api/v1/favorites"] as const,
    list: getGetFavoriteListingsQueryKey,
    status: getGetFavoriteStatusesQueryKey,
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
  maps: {
    all: ["/api/v1/maps/address/place"] as const,
    lists: () => ["/api/v1/maps/address/place"] as const,
    addressSuggestions: getGetMapAddressSuggestionsQueryKey,
    list: getGetMapAddressPlaceQueryKey,
  },
  notificationTemplates: {
    all: ["/api/v1/notification-templates"] as const,
    lists: () => ["/api/v1/notification-templates"] as const,
    list: getGetNotificationTemplatesQueryKey,
    notificationTemplate: getGetNotificationTemplateByIdQueryKey,
  },
  notifications: {
    all: ["/api/v1/notifications"] as const,
    lists: () => ["/api/v1/notifications"] as const,
    list: getGetNotificationsQueryKey,
    unreadCount: getGetUnreadNotificationCountQueryKey,
    history: getGetNotificationHistoryQueryKey,
    devices: getGetNotificationDevicesQueryKey,
    preferences: getGetNotificationPreferencesQueryKey,
    platformNotificationHistory: getGetPlatformNotificationHistoryQueryKey,
  },
  ownerApplication: {
    all: ["/api/v1/owner-applications"] as const,
    lists: () => ["/api/v1/owner-applications"] as const,
    me: getGetMyOwnerApplicationQueryKey,
    list: getGetOwnerApplicationsQueryKey,
  },
  ownerDirectory: {
    all: ["/api/v1/owners"] as const,
    lists: () => ["/api/v1/owners"] as const,
    list: getGetOwnerDirectoryQueryKey,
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
    list: getGetMyPostsQueryKey,
    detail: getGetMyPostByIdQueryKey,
    adminPosts: getGetAdminPostsQueryKey,
    adminPostReviewQueue: getGetAdminPostReviewQueueQueryKey,
    adminPost: getGetAdminPostByIdQueryKey,
  },
  propertyInquiry: {
    all: ["/api/v1/property-inquiries"] as const,
    lists: () => ["/api/v1/property-inquiries"] as const,
    mine: getGetMyPropertyInquiriesQueryKey,
    list: getGetPropertyInquiriesQueryKey,
  },
  propertyListing: {
    all: ["/api/v1/property-listings"] as const,
    lists: () => ["/api/v1/property-listings"] as const,
    list: getGetManagedPropertyListingsQueryKey,
    detail: getGetManagedPropertyListingByIdQueryKey,
  },
  property: {
    all: ["/api/v1/properties"] as const,
    lists: () => ["/api/v1/properties"] as const,
    list: getGetPropertiesQueryKey,
    detail: getGetPropertyByIdQueryKey,
    buildings: getGetPropertyBuildingsQueryKey,
    trash: getGetPropertyTrashQueryKey,
  },
  publicListing: {
    all: ["/api/v1/public/listings"] as const,
    lists: () => ["/api/v1/public/listings"] as const,
    list: getGetPublicListingsQueryKey,
    bySlug: getGetPublicListingBySlugQueryKey,
    media: getGetPublicListingMediaQueryKey,
  },
  publicPosts: {
    all: ["/api/v1/public/posts"] as const,
    lists: () => ["/api/v1/public/posts"] as const,
    list: getGetPublicPostsQueryKey,
    bySlug: getGetPublicPostBySlugQueryKey,
    media: getGetPublicPostMediaQueryKey,
  },
  refreshTokenAuditLogs: {
    all: ["/api/v1/refresh-token-audit-logs"] as const,
    lists: () => ["/api/v1/refresh-token-audit-logs"] as const,
    list: getGetRefreshTokenAuditLogsQueryKey,
    detail: getGetRefreshTokenAuditLogByIdQueryKey,
  },
  residenceRecord: {
    all: ["/api/v1/residence-records"] as const,
    lists: () => ["/api/v1/residence-records"] as const,
    list: getGetResidenceRecordsQueryKey,
    detail: getGetResidenceRecordByIdQueryKey,
  },
  residenceRecords: {
    all: ["/api/v1/residence-records/dashboard"] as const,
    lists: () => ["/api/v1/residence-records/dashboard"] as const,
    residenceExpirationAlerts: getGetResidenceExpirationAlertsQueryKey,
    detail: getGetResidenceRecordDetailQueryKey,
    list: getGetResidenceRecordDashboardQueryKey,
  },
  resident: {
    all: ["/api/v1/residents"] as const,
    lists: () => ["/api/v1/residents"] as const,
    list: getGetResidentsQueryKey,
    detail: getGetResidentByIdQueryKey,
    stays: getGetResidentStaysQueryKey,
    documents: getGetResidentDocumentsQueryKey,
    tenantInvitations: getGetTenantInvitationsQueryKey,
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
  room: {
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
  siteSettings: {
    all: ["/api/v1/public/site-settings"] as const,
    lists: () => ["/api/v1/public/site-settings"] as const,
    seoFooterSettings: getGetSeoFooterSettingsQueryKey,
    list: getGetPublicSiteSettingsQueryKey,
    ogImage: getGetPublicSiteSettingsOgImageQueryKey,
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

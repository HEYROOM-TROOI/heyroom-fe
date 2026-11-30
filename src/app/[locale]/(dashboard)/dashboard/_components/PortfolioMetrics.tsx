import { Link } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertTriangle,
  Building2,
  CircleDollarSign,
  DoorOpen,
  Radio,
  Wrench,
  Users,
} from "lucide-react";
import type {
  DashboardFinance,
  DashboardOccupancy,
  DashboardOperations,
  DashboardPropertyOccupancy,
} from "@/lib/api/dashboard";
import { workspaceHref } from "@/lib/auth/workspace-routes";
import { useFormat } from "@/lib/i18n/use-format";
import { localeTag } from "@/lib/i18n/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardMetric, DashboardSectionTitle, NotAvailableNote } from "./DashboardUi";
import type { AppLocale } from "@/i18n/routing";

function formatPercentValue(value: number | null, localeTagValue: string): string {
  return new Intl.NumberFormat(localeTagValue, { maximumFractionDigits: 2 }).format(
    value ?? 0,
  );
}

export function PortfolioMetrics({
  role,
  occupancy,
  currentResidents,
  finance,
  operations,
  properties,
  propertyOccupancy,
}: {
  role: "owner" | "admin";
  occupancy: DashboardOccupancy;
  currentResidents: { people_present: number; guests_present: number };
  finance: DashboardFinance;
  operations: DashboardOperations;
  properties: Array<{ id: string; name: string; status: string }>;
  propertyOccupancy: DashboardPropertyOccupancy[];
}) {
  const t = useTranslations("dashboard");
  const fmt = useFormat();
  const locale = useLocale() as AppLocale;
  // Admin reads rent figures as tenant→owner money, not HeyRoom revenue.
  const fk = role === "admin" ? "overview.portfolio.admin" : "overview.portfolio";
  const highestAmount = finance.trend.reduce((max, row) => {
    const issued = BigInt(row.issued.split(".")[0] || "0");
    const collected = BigInt(row.collected.split(".")[0] || "0");
    return issued > max
      ? issued > collected
        ? issued
        : collected
      : collected > max
        ? collected
        : max;
  }, BigInt(0));
  const chartWidth = (value: string) => {
    const amount = BigInt(value.split(".")[0] || "0");
    if (highestAmount === BigInt(0)) return 0;
    return Number((amount * BigInt(100)) / highestAmount);
  };

  return (
    <div className="space-y-8">
      <section aria-labelledby="portfolio-occupancy">
        <DashboardSectionTitle
          id="portfolio-occupancy"
          title={t("overview.portfolio.occupancyTitle")}
          description={t("overview.portfolio.occupancyDescription", {
            definition:
              occupancy.definition === "active_room_contract_as_of_date"
                ? t("overview.portfolio.definitionCurrentDate")
                : t("overview.portfolio.definitionCutoff"),
            rate:
              occupancy.rate_percent === null
                ? t("overview.portfolio.noVacancyRate")
                : `${formatPercentValue(occupancy.rate_percent, localeTag(locale))}%`,
          })}
        />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardMetric
            label={t("overview.portfolio.occupiedRoomsLabel")}
            value={`${occupancy.occupied_rooms}/${occupancy.rentable_rooms}`}
            detail={t("overview.portfolio.occupiedRoomsDetail", {
              rate:
                occupancy.rate_percent === null
                  ? t("overview.portfolio.noVacancyRate")
                  : `${formatPercentValue(occupancy.rate_percent, localeTag(locale))}%`,
            })}
            icon={DoorOpen}
          />
          <DashboardMetric
            label={t("overview.portfolio.vacantRoomsLabel")}
            value={occupancy.vacant_rooms}
            detail={t("overview.portfolio.vacantRoomsDetail")}
            icon={Building2}
          />
          <DashboardMetric
            label={t("overview.portfolio.maintenanceRoomsLabel")}
            value={occupancy.maintenance_rooms}
            detail={t("overview.portfolio.maintenanceRoomsDetail")}
            icon={Wrench}
          />
          <DashboardMetric
            label={t("overview.portfolio.residentsLabel")}
            value={currentResidents.people_present}
            // B-10 F7: guests_present is a separate ResidentStay group (GUEST),
            // not a subset of people_present — say so to avoid "1 người · 0 khách
            // đang lưu trú" reading as contradictory.
            detail={t("overview.portfolio.residentsDetail", {
              count: currentResidents.guests_present,
            })}
            icon={Users}
          />
        </div>
        {occupancy.reserved_rooms > 0 || occupancy.status_conflicts > 0 ? (
          <div
            className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"
            role="status"
          >
            <p className="font-semibold">{t("overview.portfolio.watchListTitle")}</p>
            <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
              {occupancy.reserved_rooms > 0 ? (
                <li>
                  {t("overview.portfolio.reservedRooms", { count: occupancy.reserved_rooms })}
                </li>
              ) : null}
              {occupancy.status_conflicts > 0 ? (
                <li>
                  {t("overview.portfolio.statusConflicts", {
                    count: occupancy.status_conflicts,
                  })}
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}
      </section>

      <section aria-labelledby="portfolio-finance">
        <DashboardSectionTitle
          id="portfolio-finance"
          title={t(`${fk}.financeTitle`)}
          description={t(`${fk}.financeDescription`, {
            period: finance.trend.at(-1)?.period ?? t("overview.portfolio.currentPeriod"),
          })}
        />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardMetric
            label={t(`${fk}.collectedLabel`)}
            value={fmt.vnd(finance.collected_period)}
            detail={t("overview.portfolio.collectedDetail")}
            icon={CircleDollarSign}
          />
          <DashboardMetric
            label={t(`${fk}.issuedLabel`)}
            value={fmt.vnd(finance.issued_period)}
            detail={t("overview.portfolio.issuedDetail", { count: finance.unpaid_bills })}
            icon={CircleDollarSign}
          />
          <DashboardMetric
            label={t(`${fk}.outstandingLabel`)}
            value={fmt.vnd(finance.outstanding_total)}
            detail={t("overview.portfolio.outstandingDetail", {
              amount: fmt.vnd(finance.overdue_total),
            })}
            icon={CircleDollarSign}
          />
          <DashboardMetric
            label={t("overview.portfolio.pendingReportsLabel")}
            value={finance.pending_payment_reports}
            detail={t("overview.portfolio.pendingReportsDetail")}
            icon={CircleDollarSign}
          />
        </div>
        <Card className="mt-4 border-slate-200 shadow-none">
          <CardHeader>
            <CardTitle className="text-base">{t("overview.portfolio.trendTitle")}</CardTitle>
            <p className="text-sm text-slate-500">
              {t("overview.portfolio.trendDescription")}
            </p>
          </CardHeader>
          <CardContent>
            {finance.trend.some(
              (row) =>
                BigInt(row.issued.split(".")[0] || "0") > BigInt(0) ||
                BigInt(row.collected.split(".")[0] || "0") > BigInt(0),
            ) ? (
              <ul className="space-y-4" aria-label={t("overview.portfolio.trendAria")}>
                {finance.trend.map((row) => (
                  <li
                    key={row.period}
                    className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[5rem_minmax(0,1fr)_auto] sm:gap-4"
                  >
                    <span className="text-sm font-medium text-slate-700">{row.period}</span>
                    <div className="space-y-1.5" aria-hidden="true">
                      <div className="h-2 overflow-hidden rounded bg-slate-100">
                        <span
                          className="block h-full rounded bg-[#123b70]"
                          style={{ width: `${chartWidth(row.issued)}%` }}
                        />
                      </div>
                      <div className="h-2 overflow-hidden rounded bg-slate-100">
                        <span
                          className="block h-full rounded bg-[#b85e15]"
                          style={{ width: `${chartWidth(row.collected)}%` }}
                        />
                      </div>
                    </div>
                    <div className="col-span-2 flex justify-between gap-2 text-xs text-slate-600 sm:col-span-1 sm:block sm:text-right">
                      <span>
                        {t("overview.portfolio.issuedShort", { amount: fmt.vnd(row.issued) })}
                      </span>
                      <span className="sm:ml-3">
                        {t("overview.portfolio.collectedShort", {
                          amount: fmt.vnd(row.collected),
                        })}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-lg bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
                {t("overview.portfolio.trendEmpty")}
              </p>
            )}
            <div
              className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-600"
              aria-label={t("overview.portfolio.legendAria")}
            >
              <span className="inline-flex items-center gap-2">
                <i aria-hidden="true" className="size-2 rounded-full bg-[#123b70]" />
                {t("overview.portfolio.legendIssued")}
              </span>
              <span className="inline-flex items-center gap-2">
                <i aria-hidden="true" className="size-2 rounded-full bg-[#b85e15]" />
                {t("overview.portfolio.legendCollected")}
              </span>
            </div>
          </CardContent>
        </Card>
      </section>

      {propertyOccupancy.length > 0 ? (
        <section aria-labelledby="portfolio-properties">
          <DashboardSectionTitle
            id="portfolio-properties"
            title={t("overview.portfolio.propertiesTitle")}
            description={t("overview.portfolio.propertiesDescription")}
          />
          <Card className="border-slate-200 shadow-none">
            <CardContent className="overflow-x-auto pt-5">
              <table className="w-full min-w-[42rem] text-left text-sm">
                <thead className="border-b border-slate-200 text-xs tracking-wide text-slate-500 uppercase">
                  <tr>
                    <th className="pr-4 pb-3 font-medium">
                      {t("overview.portfolio.colProperty")}
                    </th>
                    <th className="pr-4 pb-3 font-medium">
                      {t("overview.portfolio.colRented")}
                    </th>
                    <th className="pr-4 pb-3 font-medium">
                      {t("overview.portfolio.colRate")}
                    </th>
                    <th className="pr-4 pb-3 font-medium">
                      {t("overview.portfolio.colResidents")}
                    </th>
                    <th className="pb-3 font-medium">{t("overview.portfolio.colAccess")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {propertyOccupancy.map((property) => (
                    <tr key={property.property_id}>
                      <th scope="row" className="py-3 pr-4 font-medium text-slate-900">
                        {property.property_name}
                      </th>
                      <td className="py-3 pr-4 text-slate-700">
                        {property.occupied_rooms}/{property.rentable_rooms}
                      </td>
                      <td className="py-3 pr-4 text-slate-700">
                        {property.rate_percent === null
                          ? t("overview.portfolio.noVacancyRate")
                          : `${formatPercentValue(property.rate_percent, localeTag(locale))}%`}
                      </td>
                      <td className="py-3 pr-4 text-slate-700">
                        {t("overview.portfolio.residentsCount", {
                          count: property.people_present,
                        })}
                      </td>
                      <td className="py-3">
                        <Link
                          className="font-medium text-[#123b70] underline-offset-4 hover:underline"
                          href={workspaceHref(role, `/properties/${property.property_id}`)}
                        >
                          {t("overview.portfolio.viewDetail")}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {properties.length > propertyOccupancy.length ? (
                <p className="mt-3 text-xs text-slate-500">
                  {t("overview.portfolio.propertiesNote")}
                </p>
              ) : null}
            </CardContent>
          </Card>
        </section>
      ) : (
        <Card className="border-slate-200 shadow-none">
          <CardContent className="flex items-start gap-3 pt-5">
            <Building2 aria-hidden="true" className="mt-0.5 size-5 text-slate-500" />
            <p className="text-sm leading-6 text-slate-600">
              {t("overview.portfolio.propertiesEmpty")}
            </p>
          </CardContent>
        </Card>
      )}

      <section aria-labelledby="portfolio-operations">
        <DashboardSectionTitle
          id="portfolio-operations"
          title={t("overview.portfolio.operationsTitle")}
          description={t("overview.portfolio.operationsDescription")}
        />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardMetric
            label={t("overview.portfolio.openIncidentsLabel")}
            value={operations.incidents.open}
            detail={t("overview.portfolio.openIncidentsDetail")}
            icon={Wrench}
          />
          <DashboardMetric
            label={t("overview.portfolio.urgentIncidentsLabel")}
            value={operations.incidents.urgent}
            detail={t("overview.portfolio.urgentIncidentsDetail")}
            icon={AlertTriangle}
          />
          <DashboardMetric
            label={t("overview.portfolio.devicesOnlineLabel")}
            value={`${operations.devices.online}/${operations.devices.total}`}
            detail={t("overview.portfolio.devicesOnlineDetail", {
              count: operations.devices.unclaimed,
            })}
            icon={Radio}
          />
          <DashboardMetric
            label={t("overview.portfolio.devicesOfflineLabel")}
            value={operations.devices.offline + operations.devices.faulty}
            detail={t("overview.portfolio.devicesOfflineDetail", {
              offline: operations.devices.offline,
              faulty: operations.devices.faulty,
            })}
            icon={AlertTriangle}
          />
        </div>
      </section>
      {role === "admin" ? (
        <p className="text-xs leading-5 text-slate-500">
          {t("overview.portfolio.adminFootnote")}
        </p>
      ) : null}
      <NotAvailableNote
        items={[
          t("overview.portfolio.notAvailable.incidentWorkflow"),
          t("overview.portfolio.notAvailable.iotReadings"),
          t("overview.portfolio.notAvailable.aiAssistant"),
        ]}
      />
    </div>
  );
}

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useWorkspaceRole } from "@/lib/hooks/use-workspace-role";
import { IncidentList } from "./_components/IncidentList";
import { ReportDialog } from "./_components/ReportDialog";
import { TicketDialog } from "./_components/TicketDialog";
import { TicketList } from "./_components/TicketList";

/**
 * Room problems stay between tenant and landlord; HeyRoom (admin) only gets the landlords'
 * IoT and software tickets (INCIDENTS 2026-12-24).
 */
export default function IncidentsPage() {
  const t = useTranslations("operations.incidents");
  const tTicket = useTranslations("operations.tickets");
  const role = useWorkspaceRole();
  const [tab, setTab] = useState<"rooms" | "heyroom">("rooms");
  const [creating, setCreating] = useState(false);
  const tickets = role === "admin" || (role === "owner" && tab === "heyroom");

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={role === "admin" ? tTicket("titleAdmin") : t("title")}
        description={role === "admin" ? tTicket("descriptionAdmin") : t(`description.${role}`)}
        actions={
          role === "owner" || role === "tenant" ? (
            <Button
              data-rumi="incident-new"
              size="lg"
              leftIcon={<Plus />}
              onClick={() => setCreating(true)}
            >
              {tickets ? tTicket("create") : t(`create.${role}`)}
            </Button>
          ) : undefined
        }
      />
      {role === "owner" ? (
        <Tabs value={tab} onValueChange={(value) => setTab(value as typeof tab)}>
          <TabsList>
            <TabsTrigger value="rooms">{t("tabRooms")}</TabsTrigger>
            <TabsTrigger value="heyroom">{t("tabHeyroom")}</TabsTrigger>
          </TabsList>
        </Tabs>
      ) : null}
      {tickets ? <TicketList admin={role === "admin"} /> : <IncidentList role={role} />}
      {creating && !tickets ? (
        <ReportDialog owner={role === "owner"} onClose={() => setCreating(false)} />
      ) : null}
      {creating && tickets ? <TicketDialog onClose={() => setCreating(false)} /> : null}
    </div>
  );
}

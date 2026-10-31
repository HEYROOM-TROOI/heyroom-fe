"use client";

import { useEffect, useState } from "react";
import { FileText, Download, Eye } from "lucide-react";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui";
import { useGetIncidentFiles } from "@/api/endpoints/incident-files";
import { useBatchFileLinks } from "@/lib/hooks/use-batch-file-links";
import { toast } from "@/lib/utils/toast";
import type { BatchLinkResultItem } from "@/api/models";

interface IncidentFilesProps {
  incidentId: string;
}

export function IncidentFiles({ incidentId }: IncidentFilesProps) {
  const t = useTranslations("operations");
  const [fileLinks, setFileLinks] = useState<BatchLinkResultItem[]>([]);
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());

  // Get incident files
  const { data: incidentFilesData, isLoading: isLoadingFiles } = useGetIncidentFiles({
    filters: `incident_id==${incidentId},deleted_at==null`,
    sortOrder: "desc",
    sortField: "created_at",
  });

  const { getFileLinks, isLoading: isLoadingLinks } = useBatchFileLinks();

  // Extract file IDs and fetch links
  useEffect(() => {
    const fetchFileLinks = async () => {
      if (!incidentFilesData?.data?.rows || incidentFilesData.data.rows.length === 0) {
        setFileLinks([]);
        return;
      }

      const fileIds = incidentFilesData.data.rows.map((item) => item.file_id);

      try {
        const links = await getFileLinks(fileIds, "view");
        setFileLinks(links);
      } catch (error: unknown) {
        toast.apiError(error, t("incidents.files.loadListError"));
      }
    };

    fetchFileLinks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incidentFilesData]);

  const isLoading = isLoadingFiles || isLoadingLinks;

  const handleDownload = async (fileId: string) => {
    try {
      const links = await getFileLinks([fileId], "download");
      const link = links[0];

      if (link.error || (!link.url && !link.fallback_endpoint)) {
        toast.error(t("incidents.files.downloadError"));
        return;
      }

      const downloadUrl = link.url || link.fallback_endpoint;
      if (!downloadUrl) return;

      // Create download link
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = "";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      toast.success(t("incidents.files.downloading"));
    } catch (error) {
      console.error("Download failed:", error);
      toast.apiError(error, t("incidents.files.downloadError"));
    }
  };

  const handleImageError = (fileId: string) => {
    setImageErrors((prev) => new Set(prev).add(fileId));
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-4 w-4" /> {t("incidents.files.title")}
          </CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          <div className="relative py-8">
            <Spinner />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!incidentFilesData?.data?.rows || incidentFilesData.data.rows.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-4 w-4" /> {t("incidents.files.title")}
          </CardTitle>
        </CardHeader>
        <CardContent className="mt-4">
          <div className="rounded-xl border border-gray-100 bg-gray-50 p-8 text-center">
            <FileText className="mx-auto h-12 w-12 text-gray-300" />
            <p className="mt-2 text-sm text-gray-500">{t("incidents.files.empty")}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-4 w-4" /> {t("incidents.files.title")}
          <span className="ml-auto text-sm font-normal text-gray-500">
            {t("incidents.files.count", { count: fileLinks.length })}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="mt-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {fileLinks.map((link) => {
            const fileUrl = link.url || link.fallback_endpoint;
            const hasError = imageErrors.has(link.file_id);

            return (
              <div
                key={link.file_id}
                className="group relative aspect-square overflow-hidden rounded-lg border border-gray-200 bg-gray-50"
              >
                {fileUrl && !link.error ? (
                  <>
                    {!hasError ? (
                      <img
                        src={fileUrl}
                        alt={t("incidents.files.altFile")}
                        className="h-full w-full object-cover transition-transform group-hover:scale-105"
                        onError={() => handleImageError(link.file_id)}
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center p-4">
                        <FileText className="h-12 w-12 text-gray-400" />
                        <p className="mt-2 text-center text-xs text-gray-500">
                          {link.file_id.substring(0, 8)}...
                        </p>
                      </div>
                    )}
                    <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => window.open(fileUrl, "_blank")}
                        leftIcon={<Eye className="h-3 w-3" />}
                      >
                        {t("incidents.files.view")}
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleDownload(link.file_id)}
                        leftIcon={<Download className="h-3 w-3" />}
                      >
                        {t("incidents.files.download")}
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <p className="text-xs text-red-500">
                      {link.error || t("incidents.files.loadError")}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

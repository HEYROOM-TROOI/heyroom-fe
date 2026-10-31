import { useLocale } from "next-intl";
import { useBatchLink } from "@/api/endpoints/files";
import type { BatchLinkResultItem } from "@/api/models";

interface UseBatchFileLinksReturn {
  getFileLinks: (
    fileIds: string[],
    mode?: "view" | "download",
  ) => Promise<BatchLinkResultItem[]>;
  isLoading: boolean;
  error: Error | null;
}

/**
 * Custom hook để lấy links cho nhiều files cùng lúc
 * Sử dụng API endpoint từ @/api/endpoints/files
 *
 * @example
 * ```tsx
 * const { getFileLinks, isLoading, error } = useBatchFileLinks();
 *
 * const handleGetLinks = async () => {
 *   const fileIds = ["file-id-1", "file-id-2"];
 *   const links = await getFileLinks(fileIds, "view");
 *
 *   links.forEach(link => {
 *     if (link.error) {
 *       console.error(`Error for ${link.file_id}:`, link.error);
 *     } else if (link.url) {
 *       console.log(`URL for ${link.file_id}:`, link.url);
 *     }
 *   });
 * };
 * ```
 */
export function useBatchFileLinks(): UseBatchFileLinksReturn {
  const locale = useLocale() as "vi" | "en";
  const batchLinkMutation = useBatchLink();

  const getFileLinks = async (
    fileIds: string[],
    mode: "view" | "download" = "view",
  ): Promise<BatchLinkResultItem[]> => {
    if (!fileIds || fileIds.length === 0) {
      throw new Error("File IDs array cannot be empty");
    }

    try {
      const response = await batchLinkMutation.mutateAsync({
        data: {
          file_ids: fileIds,
          mode,
        },
      });

      if (!response.success) {
        // Bilingual API contract: page locale first, then the other language.
        const messages = response.errors?.[0]?.messages;
        const errorMessage =
          messages?.[locale] ?? messages?.vi ?? messages?.en ?? "Failed to get file links";
        throw new Error(errorMessage);
      }

      return response.data || [];
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Unknown error occurred");
      throw error;
    }
  };

  return {
    getFileLinks,
    isLoading: batchLinkMutation.isPending,
    error: batchLinkMutation.error as Error | null,
  };
}

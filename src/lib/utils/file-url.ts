export const getFileUrl = (fileId: string) => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "";
  return `${baseUrl}/api/v1/files/${fileId}/content?mode=view`;
};

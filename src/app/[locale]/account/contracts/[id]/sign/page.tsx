"use client";

import { use, useEffect, useState } from "react";
import { ArrowLeft, FileSignature, Printer } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ContractDocumentSheet } from "@/components/contracts/ContractDocumentSheet";
import { SignatureCapture } from "@/components/contracts/SignatureCapture";
import { Link, useRouter } from "@/i18n/navigation";
import {
  reviewContract,
  signContract,
  useContract,
  useContractDocument,
} from "@/lib/api/contracts";
import { LEGAL_PROFILE_QUERY_KEY } from "@/lib/api/profile";
import { useAuthStore } from "@/lib/stores";
import { toast } from "@/lib/utils/toast";

/**
 * Tenant signing page: the whole A4 contract scrolls vertically, a bottom bar
 * leads to the signature box. The Owner has already signed when the contract
 * reaches this page (IN_APP_SIGNATURE, PENDING_SIGNATURE).
 */
export default function SignContractPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useTranslations("account.contracts.sign");
  const tf = useTranslations("account.legal.fields");
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const contractQuery = useContract(isHydrated && isAuthenticated ? id : "");
  const documentQuery = useContractDocument(isHydrated && isAuthenticated ? id : "");
  const [signOpen, setSignOpen] = useState(false);
  const [declineOpen, setDeclineOpen] = useState(false);
  const contract = contractQuery.data?.data;
  const doc = documentQuery.data?.data;
  const selfPath = `/account/contracts/${id}/sign`;
  // Only in-app paths: back to the rental process so the tenant lands on the payment step.
  const returnParam = searchParams.get("returnTo");
  const returnTo = returnParam?.startsWith("/account/") ? returnParam : "/account/rentals";

  useEffect(() => {
    if (isHydrated && !isAuthenticated)
      router.replace(`/login?returnTo=${encodeURIComponent(selfPath)}`);
  }, [isAuthenticated, isHydrated, router, selfPath]);

  const done = async () => {
    await queryClient.invalidateQueries({ queryKey: ["/api/v1/contracts"] });
    await queryClient.invalidateQueries({ queryKey: LEGAL_PROFILE_QUERY_KEY });
  };
  const signMutation = useMutation({
    mutationFn: (signatureImage?: string) =>
      signContract(id, {
        version: contract!.version,
        document_sha256: doc!.document_sha256!,
        consent: true,
        ...(signatureImage ? { signature_image: signatureImage } : {}),
      }),
    onSuccess: async () => {
      toast.success(t("signedToast"));
      setSignOpen(false);
      await done();
      router.push(returnTo);
    },
    onError: async (error: unknown) => {
      toast.apiError(error, t("signError"));
      await done();
    },
  });
  const declineMutation = useMutation({
    mutationFn: () => reviewContract(id, { version: contract!.version, decision: "DECLINE" }),
    onSuccess: async () => {
      toast.success(t("declinedToast"));
      await done();
      router.replace("/account/contracts");
    },
    onError: (error: unknown) => toast.apiError(error, t("declineError")),
  });

  if (contractQuery.isLoading || documentQuery.isLoading || !isHydrated) {
    return <p className="p-10 text-center text-slate-500">{t("loading")}</p>;
  }
  if (!contract || !doc) {
    return (
      <div className="p-10 text-center">
        <p className="text-rose-600">{t("unavailable")}</p>
        <Link
          href="/account/rentals"
          className="mt-4 inline-flex font-semibold text-[#123b70]"
        >
          {t("backToContracts")}
        </Link>
      </div>
    );
  }

  const awaitingMe =
    contract.status === "PENDING_SIGNATURE" &&
    contract.signature_method === "IN_APP_SIGNATURE";
  const missing = doc.lessee_missing_fields;
  return (
    <main className="min-h-screen bg-slate-100 pb-40 print:bg-white print:pb-0">
      <div className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-[210mm] items-center justify-between gap-3 px-4 py-3">
          <Link
            href={returnTo}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#b85e15]"
          >
            <ArrowLeft className="size-4" /> {t("backToContracts")}
          </Link>
          <h1 className="text-base font-semibold text-slate-900">{t("title")}</h1>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123b70]"
          >
            <Printer className="size-4" aria-hidden /> {t("print")}
          </button>
        </div>
      </div>

      <ContractDocumentSheet
        hideToolbar
        title={doc.title}
        contractNumber={doc.kind === "CONTRACT" ? doc.contract_number : null}
        placeAndDate={doc.place_and_date}
        content={doc.content}
        signatures={{
          left: doc.signatures.left,
          right: doc.signatures.right,
          leftName: doc.signatures.left_name,
          rightName: doc.signatures.right_name,
          leftImage: doc.signatures.left_image,
          rightImage: doc.signatures.right_image,
          leftSignedAt: doc.signatures.left_signed_at,
          rightSignedAt: doc.signatures.right_signed_at,
        }}
        documentSha256={doc.signatures.right_signed_at ? doc.document_sha256 : null}
      />

      <div className="fixed inset-x-0 bottom-0 z-30 rounded-t-3xl border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_rgba(15,42,85,0.12)] print:hidden">
        <div className="mx-auto max-w-[210mm] px-5 py-4 sm:py-5">
          {!awaitingMe ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600">
                {contract.status === "SIGNED" || doc.signatures.right_signed_at
                  ? t("alreadySigned")
                  : t("notAwaiting")}
              </p>
              <Link
                href={`/print/contracts/${id}`}
                target="_blank"
                className="inline-flex items-center gap-2 rounded-full bg-[#123b70] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0d2f5b]"
              >
                <Printer className="size-4" aria-hidden /> {t("printOrDownload")}
              </Link>
            </div>
          ) : missing.length ? (
            <div className="space-y-3">
              <h2 className="font-semibold">{t("profileTitle")}</h2>
              <p className="text-sm leading-6 text-slate-600">
                {t("profileDescription", {
                  fields: missing.map((field) => tf(field)).join(", "),
                })}
              </p>
              <Link
                href={`/account/legal?returnTo=${encodeURIComponent(selfPath)}`}
                className="inline-flex rounded-full bg-[#123b70] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0d2f5b]"
              >
                {t("completeProfile")}
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              <h2 className="font-semibold">{t("readyTitle")}</h2>
              <p className="text-sm leading-6 text-slate-600">{t("readyDescription")}</p>
              <div className="flex flex-wrap justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-full"
                  disabled={declineMutation.isPending}
                  onClick={() => setDeclineOpen(true)}
                >
                  {t("decline")}
                </Button>
                <Button
                  type="button"
                  data-rumi="sign-now"
                  className="rounded-full bg-[#c0262d] hover:bg-[#a51f25]"
                  leftIcon={<FileSignature className="size-4" />}
                  onClick={() => setSignOpen(true)}
                >
                  {t("signNow")}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      <Dialog open={signOpen} onOpenChange={setSignOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("dialogTitle")}</DialogTitle>
            <DialogDescription>{t("dialogDescription")}</DialogDescription>
          </DialogHeader>
          <SignatureCapture
            returnTo={selfPath}
            confirmLabel={t("confirmSign")}
            pending={signMutation.isPending}
            disabled={!doc.document_sha256}
            onConfirm={(image) => signMutation.mutate(image)}
          />
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={declineOpen}
        onOpenChange={setDeclineOpen}
        variant="warning"
        title={t("declineTitle")}
        description={t("declineDescription")}
        confirmLabel={t("decline")}
        isLoading={declineMutation.isPending}
        onConfirm={() => declineMutation.mutate()}
      />
    </main>
  );
}

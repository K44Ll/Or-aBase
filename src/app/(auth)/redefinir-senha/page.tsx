import { FormError } from "@/components/auth/form-feedback";
import { Skeleton } from "@/components/ui/empty-state";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata: Metadata = { title: "Redefinir senha" };

export default function ResetPasswordPage(props: PageProps<"/redefinir-senha">) {
  return (
    <Suspense fallback={<ResetPasswordSkeleton />}>
      <ResetPasswordContent searchParams={props.searchParams} />
    </Suspense>
  );
}

function ResetPasswordSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="flex flex-col gap-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-9.5 w-full" />
      </div>
    </div>
  );
}

async function ResetPasswordContent({
  searchParams,
}: {
  searchParams: PageProps<"/redefinir-senha">["searchParams"];
}) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : undefined;
  const errorCode = typeof params.error === "string" ? params.error : undefined;

  if (errorCode) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="font-display text-2xl font-semibold tracking-tight">Link inválido</h1>
        <FormError message="Este link de recuperação expirou ou já foi utilizado." />
        <Link
          href="/recuperar-senha"
          className="text-xs font-medium text-primary hover:underline"
        >
          Solicitar um novo link
        </Link>
      </div>
    );
  }

  return <ResetPasswordForm token={token} />;
}

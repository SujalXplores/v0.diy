import { BubbleChatIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export async function LoginNotice({
  searchParams,
}: Pick<PageProps<"/login">, "searchParams">) {
  const { callbackUrl } = await searchParams;
  const destination = Array.isArray(callbackUrl) ? callbackUrl[0] : callbackUrl;
  if (destination !== "/") {
    return null;
  }

  return (
    <Alert>
      <HugeiconsIcon icon={BubbleChatIcon} strokeWidth={2} />
      <AlertTitle>Sign in to start chatting</AlertTitle>
      <AlertDescription>
        Your prompt is saved and will be waiting when you&apos;re back.
      </AlertDescription>
    </Alert>
  );
}

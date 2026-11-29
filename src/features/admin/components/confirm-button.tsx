"use client";

import { useCallback, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/features/library/components/modal";
import { ActionNotice } from "./notice";
import { useContestAction } from "./use-action";

type Props = Omit<React.ComponentProps<typeof Button>, "onClick"> & {
  title: string;
  description: React.ReactNode;
  confirmLabel: string;
  action: (
    reason: string,
  ) => Promise<{ error: string | null; message?: string }>;
  danger?: boolean;
  /** Bắt buộc nhập lý do trước khi xác nhận. */
  reasonLabel?: string;
  onDone?: () => void;
};

/** Nút hỏi lại trước khi làm một thao tác khó hoàn tác. */
export function ConfirmButton({
  title,
  description,
  confirmLabel,
  action,
  danger = false,
  reasonLabel,
  onDone,
  children,
  ...button
}: Props) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const { pending, error, run, clear } = useContestAction();
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <Button
        type="button"
        {...button}
        onClick={() => {
          clear();
          setReason("");
          setOpen(true);
        }}
      >
        {children}
      </Button>
      {open && (
        <Modal
          title={title}
          onClose={close}
          footer={
            <>
              <Button variant="outline" disabled={pending} onClick={close}>
                Hủy
              </Button>
              <Button
                variant={danger ? "destructive" : "default"}
                disabled={
                  pending || (!!reasonLabel && reason.trim().length < 3)
                }
                onClick={async () => {
                  if (await run(() => action(reason))) {
                    setOpen(false);
                    onDone?.();
                  }
                }}
              >
                {pending && (
                  <LoaderCircle className="size-4 animate-spin" aria-hidden />
                )}
                {confirmLabel}
              </Button>
            </>
          }
        >
          <div className="space-y-4 p-5 text-sm leading-6 sm:p-6">
            <div className="text-muted-foreground">{description}</div>
            {reasonLabel && (
              <label className="block space-y-1.5 font-semibold">
                {reasonLabel}
                <textarea
                  rows={3}
                  maxLength={300}
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  className="block w-full rounded-xl border-2 border-input bg-background p-3 text-sm font-normal focus-visible:border-primary focus-visible:outline-none"
                />
              </label>
            )}
            <ActionNotice error={error} message="" />
          </div>
        </Modal>
      )}
    </>
  );
}

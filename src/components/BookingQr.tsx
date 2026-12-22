import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { BrowserQRCodeReader, type IScannerControls } from "@zxing/browser";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X, QrCode, Camera } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/integrations/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { qk } from "@/lib/queryKeys";

export function BookingQr({ token, verified }: { token: string; verified?: boolean }) {
  const { locale } = useI18n();
  const ar = locale === "ar";
  const [open, setOpen] = useState(false);
  return <>
    <Button variant="outline" size="sm" onClick={() => setOpen(true)}><QrCode className="me-1 h-4 w-4" />QR</Button>
    {open && <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
      <div role="dialog" aria-modal="true" className="space-y-4 rounded-2xl bg-card p-6 text-center shadow-elevated">
        <div className="flex items-center justify-between gap-4"><h2 className="font-bold">{ar ? "رمز الحجز" : "Booking QR code"}</h2>
          <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close"><X /></Button></div>
        <div className="rounded-lg bg-white p-3"><QRCodeSVG value={token} size={220} /></div>
        <p className="text-sm">{verified ? (ar ? "تم التحقق من الحجز" : "Booking verified") : (ar ? "اعرض الرمز للمضيف عند الوصول" : "Show this code to your host on arrival")}</p>
      </div>
    </div>}
  </>;
}

export function BookingQrScanner() {
  const { locale } = useI18n();
  const ar = locale === "ar";
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [camera, setCamera] = useState(false);
  const [token, setToken] = useState("");
  const [result, setResult] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  const handled = useRef(false);
  const verify = useMutation({
    mutationFn: (value: string) => api.post<{ data: { id: string; item?: { title?: string } } }>("/host/bookings/verify-qr", { qr_token: value }),
    onSuccess: (response) => {
      setResult(response.data.item?.title ?? response.data.id);
      setCamera(false); setToken("");
      void qc.invalidateQueries({ queryKey: qk.bookings.all });
      toast.success(ar ? "تم التحقق من الحجز" : "Booking verified");
    },
    onError: (e) => { toast.error(e.message); handled.current = false; },
  });
  useEffect(() => {
    if (!open || !camera || !video.current) return;
    let controls: IScannerControls | undefined;
    let cancelled = false;
    const reader = new BrowserQRCodeReader();
    void reader.decodeFromVideoDevice(undefined, video.current, (scan, _error, active) => {
      if (scan && !handled.current) {
        handled.current = true;
        active.stop();
        setToken(scan.getText()); setCamera(false);
        verify.mutate(scan.getText());
      }
    }).then((c) => { if (cancelled) c.stop(); else controls = c; }).catch(() => {
      if (!cancelled) { setCamera(false); toast.error(ar ? "تعذر تشغيل الكاميرا" : "Could not start camera"); }
    });
    return () => { cancelled = true; controls?.stop(); };
    // The scanner is restarted only when the camera is opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, camera]);
  function close() { setOpen(false); setCamera(false); setResult(""); setToken(""); handled.current = false; }
  return <>
    <Button variant="outline" onClick={() => { setOpen(true); handled.current = false; }}><QrCode className="me-2 h-4 w-4" />{ar ? "مسح رمز الحجز" : "Scan booking QR"}</Button>
    {open && <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
      <div role="dialog" aria-modal="true" className="w-full max-w-md space-y-4 rounded-2xl bg-card p-6 shadow-elevated">
        <div className="flex items-center justify-between"><h2 className="font-bold">{ar ? "التحقق من الحجز" : "Verify booking"}</h2>
          <Button variant="ghost" size="icon" onClick={close} aria-label="Close"><X /></Button></div>
        {camera && <video ref={video} className="w-full rounded-lg bg-black" muted playsInline />}
        {!camera && <Button variant="outline" onClick={() => { handled.current = false; setResult(""); setCamera(true); }}><Camera className="me-2 h-4 w-4" />{ar ? "تشغيل الكاميرا" : "Start camera"}</Button>}
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); setCamera(false); setResult(""); verify.mutate(token.trim()); }}>
          <Input required value={token} onChange={(e) => setToken(e.target.value)} placeholder={ar ? "أو أدخل رمز الحجز" : "Or enter booking code"} />
          <Button disabled={verify.isPending || !token.trim()}>{ar ? "تحقق" : "Verify"}</Button>
        </form>
        {result && <p className="text-sm text-success">{ar ? "تم التحقق" : "Verified"} · {result}</p>}
      </div>
    </div>}
  </>;
}

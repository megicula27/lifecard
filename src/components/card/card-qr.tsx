import { QRCodeSVG } from "qrcode.react";

export function CardQr({ url }: { url: string }) {
  return (
    <div className="rounded-lg bg-white p-4">
      <QRCodeSVG
        value={url}
        size={240}
        level="M"
        marginSize={0}
        title="LifeCard emergency QR code"
        className="mx-auto h-auto w-full max-w-60"
      />
    </div>
  );
}

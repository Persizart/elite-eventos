import QRCode from "qrcode"

export async function generateQRCode(
  content: string,
) {
  return QRCode.toDataURL(content, {
    errorCorrectionLevel: "H",
    margin: 4,
    width: 420,
  })
}
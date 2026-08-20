import {
  useEffect,
  useId,
  useRef,
} from "react"

import {
  Html5Qrcode,
  Html5QrcodeSupportedFormats,
} from "html5-qrcode"

import "./QRScanner.css"

interface QRScannerProps {
  onScan: (value: string) => void
  disabled?: boolean
}

export function QRScanner({
  onScan,
  disabled = false,
}: QRScannerProps) {
  const scannerId =
    useId().replace(/:/g, "")

  const scannerRef =
    useRef<Html5Qrcode | null>(null)

  const alreadyRead =
    useRef(false)

  useEffect(() => {
    if (disabled) {
      return
    }

    const scanner = new Html5Qrcode(
      scannerId,
      {
        formatsToSupport: [
          Html5QrcodeSupportedFormats.QR_CODE,
        ],
        verbose: false,
      },
    )

    scannerRef.current = scanner
    alreadyRead.current = false

    async function start() {
      try {
        const cameras =
          await Html5Qrcode.getCameras()

        if (cameras.length === 0) {
          throw new Error(
            "Nenhuma câmera encontrada",
          )
        }

        const camera =
          cameras.find((item) => {
            const name =
              item.label.toLowerCase()

            return (
              name.includes("back") ||
              name.includes("rear") ||
              name.includes("traseira")
            )
          }) ?? cameras[0]

        await scanner.start(
          camera.id,

          {
            fps: 15,

            qrbox: (
              viewfinderWidth,
              viewfinderHeight,
            ) => {
              const size = Math.floor(
                Math.min(
                  viewfinderWidth,
                  viewfinderHeight,
                ) * 0.65,
              )

              return {
                width: size,
                height: size,
              }
            },

            aspectRatio: 4 / 3,

            disableFlip: false,
          },

          async (decodedText) => {
            if (alreadyRead.current) {
              return
            }

            alreadyRead.current = true

            console.log(
              "QR detectado:",
              decodedText,
            )

            if (scanner.isScanning) {
              await scanner.stop()
            }

            onScan(decodedText)
          },

          () => {
            // É normal falhar várias vezes
            // enquanto procura um QR.
          },
        )
      } catch (error) {
        console.error(
          "Erro no scanner:",
          error,
        )
      }
    }

    void start()

    return () => {
      const current =
        scannerRef.current

      if (
        current &&
        current.isScanning
      ) {
        void current.stop()
      }

      scannerRef.current = null
    }
  }, [
    disabled,
    onScan,
    scannerId,
  ])

  return (
    <div className="qr-scanner-wrapper">
      <div
        id={scannerId}
        className="qr-scanner"
      />
    </div>
  )
}
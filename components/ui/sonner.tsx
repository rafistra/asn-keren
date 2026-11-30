"use client"

import { useEffect, useState } from "react"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

// §2.4: toast berhasil berlatar --color-success 4 detik, kanan atas (desktop) / bawah tengah (mobile).
const Toaster = ({ ...props }: ToasterProps) => {
  const [mobile, setMobile] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)")
    const set = () => setMobile(mq.matches)
    set()
    mq.addEventListener("change", set)
    return () => mq.removeEventListener("change", set)
  }, [])

  return (
    <Sonner
      position={mobile ? "bottom-center" : "top-right"}
      duration={4000}
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--color-surface)",
          "--normal-text": "var(--color-text)",
          "--normal-border": "var(--color-border)",
          "--success-bg": "var(--color-success)",
          "--success-text": "var(--color-on-signal)",
          "--success-border": "var(--color-success)",
          "--error-bg": "var(--color-danger)",
          "--error-text": "var(--color-on-signal)",
          "--error-border": "var(--color-danger)",
          "--warning-bg": "var(--color-warning)",
          "--warning-text": "var(--color-on-signal)",
          "--warning-border": "var(--color-warning)",
          "--info-bg": "var(--color-info)",
          "--info-text": "var(--color-on-signal)",
          "--info-border": "var(--color-info)",
          "--border-radius": "var(--radius-md)",
        } as React.CSSProperties
      }
      richColors
      toastOptions={{ classNames: { toast: "cn-toast font-sans" } }}
      {...props}
    />
  )
}

export { Toaster }

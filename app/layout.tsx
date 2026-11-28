import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { AppProvider } from "@/lib/store";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SIM CPMI – LPK Delta Abadi International",
  description:
    "Sistem Informasi Manajemen Rekrutmen & Penempatan CPMI – LPK Delta Abadi International, Sukabumi – Kuwait",
  icons: {
    icon: "/logo_delta_abadi.png",
    apple: "/logo_delta_abadi.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={plusJakarta.variable}>
      <body className={`${plusJakarta.className} bg-[#F8FAFC] text-slate-900 antialiased min-h-[100dvh]`}>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}

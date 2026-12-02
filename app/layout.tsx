import type { Metadata } from "next";
import { Noto_Sans_Thai } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { BottomNav } from "@/components/layout/bottom-nav";

export const dynamic = 'force-dynamic';

const font = Noto_Sans_Thai({ subsets: ["thai", "latin"], variable: "--font-thai", display: "swap" });

export const metadata: Metadata = {
  title: "PortifyX | ภาพรวมพอร์ตคริปโตจากทุก Exchange",
  description: "ดูพอร์ตคริปโตจากทุก Exchange ในที่เดียว แบบอ่านอย่างเดียว",
};

// Apply the saved theme before first paint to avoid a light flash.
const themeScript = `try{var s=JSON.parse(localStorage.getItem('portifyx-ui')||'null');if(s&&s.state&&s.state.theme==='dark')document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th" className={font.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="bg-background text-foreground flex min-h-screen font-sans antialiased">
        <Providers>
          <Sidebar />
          <div className="flex-1 flex flex-col min-w-0 pb-16 lg:pb-0">
            <Topbar />
            {children}
            <p className="text-center text-[11px] text-muted my-6">ไม่ใช่คำแนะนำการลงทุน</p>
          </div>
          <BottomNav />
        </Providers>
      </body>
    </html>
  );
}

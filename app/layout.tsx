import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/header";

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: "Shipyard",
  description: "Claude Code로 만든 프로젝트 자랑하기",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let profile: { id: string; full_name: string | null; avatar_url: string | null } | null = null
  if (user) {
    const { data } = await supabase
      .from('profiles')
      .select('full_name, avatar_url')
      .eq('id', user.id)
      .single()
    profile = {
      id: user.id,
      full_name: data?.full_name ?? null,
      avatar_url: data?.avatar_url ?? null,
    }
  }

  return (
    <html lang="ko" className={inter.variable}>
      <body className="antialiased">
        <Header user={profile} />
        {children}
      </body>
    </html>
  );
}

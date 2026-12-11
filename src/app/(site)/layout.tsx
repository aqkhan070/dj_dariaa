import { Providers } from "@/components/Providers";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return <Providers>{children}</Providers>;
}

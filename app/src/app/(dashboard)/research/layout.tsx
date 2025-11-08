import { Shell } from '@/components/layout';

export default function ResearchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Shell>
      {children}
    </Shell>
  );
}
import { AnnouncementSSEProvider } from "./announcement-sse-provider";

export default function AnnouncementsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AnnouncementSSEProvider>
      {children}
    </AnnouncementSSEProvider>
  );
}

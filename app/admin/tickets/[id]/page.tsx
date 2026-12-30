import { LiveRegistrationDetailPage } from "@/components/admin/details/live-detail-pages"

export default async function TicketPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <LiveRegistrationDetailPage id={id} variant="ticket" />
}

import { defaultCertificateVisibility, type CertificateVisibility } from "@/components/certificates/certificate-artwork"

export type DeliveryStatus = "sent" | "ready" | "not_ready"

export type CertificateEvent = {
  id: string
  title: string
  date: string
  venue: string
  templateName: string
  background: string
  footer: string
  signatory: string
  visibility: CertificateVisibility
  venueLogoUrl: string
  texts: { heading: string; verifiedBadge: string; eventPrefix: string }
}

export type CustomerAsset = {
  id: string
  certificateId: string
  eventId: string
  attendee: string
  email: string
  ticket: string
  certificateNo: string
  cardNo: string
  certificateStatus: DeliveryStatus
  certificateSentAt: string
  certificateTemplateId: string
  certificateTemplateName: string
  cardStatus: DeliveryStatus
  cardSentAt: string
  cardTemplateId: string
  cardTemplateName: string
  checkedIn: boolean
}

export type CertificateTemplateOption = {
  id: string
  eventId: string
  name: string
  isDefault: boolean
  isActive: boolean
}

export function normalizeDelivery(row: any): CustomerAsset {
  const eventId = String(row.event_id)
  return {
    id: String(row.attendee_id),
    certificateId: row.certificate_id ? String(row.certificate_id) : "",
    eventId,
    attendee: row.full_name || "Customer",
    email: row.email || "",
    ticket: row.ticket_name_en || row.ticket_name_ar || "Ticket",
    certificateNo: row.certificate_number || `CERT-${row.attendee_number || row.attendee_id}`,
    cardNo: row.card_number || `CARD-${row.attendee_number || row.attendee_id}`,
    certificateStatus: row.certificate_status === "issued" ? "sent" : row.checked_in_at ? "ready" : "not_ready",
    certificateSentAt: row.certificate_sent_at || "",
    certificateTemplateId: row.certificate_template_id ? String(row.certificate_template_id) : "",
    certificateTemplateName: row.certificate_template_name || "",
    cardStatus: row.card_id ? "sent" : "ready",
    cardSentAt: row.card_sent_at || "",
    cardTemplateId: row.card_template_id ? String(row.card_template_id) : "",
    cardTemplateName: row.card_template_name || "",
    checkedIn: Boolean(row.checked_in_at),
  }
}

export function normalizeDeliveryEvent(row: any): CertificateEvent {
  return {
    id: String(row.id),
    title: row.title_en || row.title_ar || "Event",
    date: row.starts_at || "",
    venue: row.venue_name_en || row.venue_city_en || "",
    templateName: "Certificate template",
    background: row.cover_image_url || "",
    footer: "Verified by Stylish Holidays.",
    signatory: row.organizer_name || "Stylish Holidays",
    visibility: { ...defaultCertificateVisibility },
    venueLogoUrl: "",
    texts: { heading: "", verifiedBadge: "", eventPrefix: "" },
  }
}

import { authApi } from "./platform-api/auth"
import { publicSiteApi } from "./platform-api/public-site"
import { publicEventsApi } from "./platform-api/public-events"
import { customerApi } from "./platform-api/customer"
import { platformAdminApi } from "./platform-api/platform-admin"
import { eventsAndTicketsApi } from "./platform-api/events-and-tickets"
import { attendanceApi } from "./platform-api/attendance"
import { registrationsApi } from "./platform-api/registrations"
import { reviewsApi } from "./platform-api/reviews"
import { kioskAndReportsApi } from "./platform-api/kiosk-and-reports"
import { documentsApi } from "./platform-api/documents"
import { usersApi } from "./platform-api/users"
import { registrationSettingsApi } from "./platform-api/registration-settings"

export { apiAssetUrl, currentAuthToken } from "./platform-api/transport"

export const platformApi = {
  ...authApi,
  ...publicSiteApi,
  ...publicEventsApi,
  ...customerApi,
  ...platformAdminApi,
  ...eventsAndTicketsApi,
  ...attendanceApi,
  ...registrationsApi,
  ...reviewsApi,
  ...kioskAndReportsApi,
  ...documentsApi,
  ...usersApi,
  ...registrationSettingsApi,
}

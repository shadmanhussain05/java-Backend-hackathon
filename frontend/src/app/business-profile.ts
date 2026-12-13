// Publish only verified company details and authorized links. Empty fields are not displayed.
export const BUSINESS_PROFILE = {
  email: '',
  phone: '',
  location: '',
  linkedinUrl: '',
  bookingUrl: '',
  team: [] as { name: string; role: string; bio: string; linkedinUrl?: string }[]
};

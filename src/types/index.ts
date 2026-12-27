export interface PaletteColor {
  name: string;
  hex: string;
  category: "neutral" | "accent";
  description: string;
  recommendedFor: string;
}

export interface MonthlyMilestone {
  id: string;
  monthLabel: string;
  title: string;
  caption: string;
  photoSrc?: string;
}

export interface EventProgramItem {
  time: string;
  title: string;
  description?: string;
  badge?: string;
}

export interface EventConfig {
  celebrant: {
    fullName: string;
    nickname: string;
    turningAge: number;
    occasion: string;
    tagline: string;
    photoPlaceholder: string;
  };
  event: {
    date: string;
    displayDate: string;
    time: string;
    displayTime: string;
    calendarStartDate: string;
    calendarEndDate: string;
  };
  venue: {
    name: string;
    hallOrArea: string;
    address: string;
    landmarks: string;
    googleMapsUrl: string;
    wazeUrl: string;
    embedMapQuery: string;
  };
  dressCode: {
    themeName: string;
    description: string;
    tip: string;
    colors: PaletteColor[];
  };
  milestones: {
    subtitle: string;
    months: MonthlyMilestone[];
  };
  program: EventProgramItem[];
  rsvp: {
    deadline: string;
    hostsLabel: string;
    contactPersons: {
      name: string;
      role: string;
      phone?: string;
      messengerUrl?: string;
      whatsappNumber?: string;
    }[];
    notes: string[];
  };
}

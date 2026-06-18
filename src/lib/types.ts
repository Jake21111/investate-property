export type Category = "barber" | "tattoo" | "piercing";

export const CATEGORIES: { key: Category; label: string; blurb: string }[] = [
  { key: "barber", label: "Barbering", blurb: "Precision cuts, fades & hot-towel shaves" },
  { key: "tattoo", label: "Tattoo", blurb: "Custom ink, fine-line & traditional work" },
  { key: "piercing", label: "Piercing", blurb: "Safe, sterile piercings & premium jewellery" },
];

export interface Service {
  id: number;
  category: Category;
  name: string;
  description: string;
  price_cents: number;
  duration_min: number;
  active: number;
  sort: number;
}

export interface GalleryItem {
  id: number;
  category: Category;
  title: string;
  image_path: string;
  sort: number;
  created_at: string;
}

export interface Booking {
  id: number;
  reference: string;
  service_id: number | null;
  service_name: string;
  category: Category;
  duration_min: number;
  date: string;
  start_min: number;
  end_min: number;
  customer_name: string;
  email: string;
  phone: string;
  notes: string;
  status: "confirmed" | "cancelled";
  created_at: string;
}

export interface DayHours {
  closed: boolean;
  open: string; // "HH:MM"
  close: string; // "HH:MM"
}

export interface ShopSettings {
  name: string;
  tagline: string;
  about: string;
  address: string;
  phone: string;
  email: string;
  instagram: string;
  facebook: string;
  mapEmbed: string;
  // booking config
  slotStepMin: number; // granularity of offered start times
  bufferMin: number; // clean-up buffer added after every appointment
  leadTimeHours: number; // earliest a same-day booking may start from now
  maxAdvanceDays: number; // how far ahead bookings open
  // weekday 0 = Sunday ... 6 = Saturday
  hours: DayHours[];
}

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

import { isAuthed } from "@/server/guard";
import { ensureAdminSeed } from "@/server/auth";
import { listServices, listGallery } from "@/server/content";
import { listBookings } from "@/server/booking";
import { getSettings } from "@/server/settings";
import LoginForm from "./LoginForm";
import AdminShell from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  ensureAdminSeed();
  if (!(await isAuthed())) {
    return <LoginForm />;
  }

  const services = listServices();
  const gallery = listGallery();
  const bookings = listBookings({ upcoming: true });
  const allBookings = listBookings();
  const settings = getSettings();

  return (
    <AdminShell
      services={services}
      gallery={gallery}
      upcoming={bookings}
      recent={allBookings.slice(0, 60)}
      settings={settings}
    />
  );
}

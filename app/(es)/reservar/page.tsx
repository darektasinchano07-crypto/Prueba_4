import { BookingPage, bookingMetadata, type BookingSearch } from "@/components/BookingPage";

export const metadata = bookingMetadata("es");

export default async function ReservarPage({ searchParams }: { searchParams: Promise<BookingSearch> }) {
  return <BookingPage lang="es" search={await searchParams} />;
}

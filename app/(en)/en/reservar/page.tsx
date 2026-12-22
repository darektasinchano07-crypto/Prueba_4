import { BookingPage, bookingMetadata, type BookingSearch } from "@/components/BookingPage";

export const metadata = bookingMetadata("en");

export default async function ReservarPage({ searchParams }: { searchParams: Promise<BookingSearch> }) {
  return <BookingPage lang="en" search={await searchParams} />;
}

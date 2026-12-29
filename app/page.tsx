import { HomePage } from "@/components/HomePage";
import { getEvents } from "@/lib/events";

export default async function Page() {
  return <HomePage events={await getEvents()} />;
}

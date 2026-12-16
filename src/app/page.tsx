import App from "../App";

// Slot availability must be fresh on every request, so this page is server
// rendered per request instead of being cached as a static page.
export const dynamic = "force-dynamic";

export default function HomePage() {
  const serverTodayLabel = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return <App serverTodayLabel={serverTodayLabel} />;
}

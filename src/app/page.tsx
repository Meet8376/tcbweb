import About from "@/components/About";
import Backdrop from "@/components/Backdrop";
import CommandPalette from "@/components/CommandPalette";
import RaceTimeline from "@/components/events/RaceTimeline";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import History from "@/components/History";
import Leaderboard from "@/components/Leaderboard";
import Loader from "@/components/Loader";
import Magnetic from "@/components/Magnetic";
import Marquee from "@/components/Marquee";
import Nav from "@/components/Nav";
import SmoothScroll from "@/components/SmoothScroll";
import Team from "@/components/Team";
import Voyage from "@/components/voyage/Voyage";
import VoyageMap from "@/components/voyage/VoyageMap";
import { getContent } from "@/lib/content/get";

export default async function Home() {
  const { settings, members, achievements, tenures, events } = await getContent();
  const session = settings.currentSession;

  return (
    <>
      <SmoothScroll />
      <Loader />
      <Magnetic />
      <CommandPalette members={members} events={events} currentSession={session} />
      <Backdrop />
      <Nav />
      <VoyageMap />
      <main>
        <Hero session={session} />
        <Marquee />
        <Voyage />
        <About stats={settings.stats} />
        <RaceTimeline events={events} />
        <History tenures={tenures} />
        <Leaderboard achievements={achievements} members={members} />
        <Team members={members} achievements={achievements} currentSession={session} />
      </main>
      <Footer session={session} />
    </>
  );
}

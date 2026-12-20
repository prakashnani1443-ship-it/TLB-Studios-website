import Compare from "@/components/home/Compare";
import Demo from "@/components/home/Demo";
import Hero from "@/components/home/Hero";
import Process from "@/components/home/Process";
import Services from "@/components/home/Services";

export default function Home() {
  return (
    <>
      <Hero />
      <Services />
      <Compare />
      <Process />
      <Demo />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import Lab from "@/components/home/Lab";
import MotionSwitch from "@/components/home/MotionSwitch";
import Scene from "@/components/home/Scene";
import Stage from "@/components/home/Stage";

export const metadata: Metadata = {
  title: "Lab",
  description: "Type a name and it becomes a tower, made from the twelve parts of the TLB mark.",
  alternates: { canonical: "/lab" },
};

export default function LabPage() {
  return (
    <div className="lab">
      <Stage />
      <header>
        <Link className="logo" href="/" aria-label="TLB Studios, home">
          <Logo />
        </Link>
        <MotionSwitch />
        <Link className="hd" href="/">
          Home
        </Link>
      </header>
      <main>
        <Scene id="lab">
          <h1 className="stp">
            <span>Type a name. </span>
            <span>Raise it.</span>
          </h1>
          <Lab />
        </Scene>
      </main>
    </div>
  );
}

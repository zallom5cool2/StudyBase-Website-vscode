import { ArrowUpRight, Compass } from "lucide-react";
import { SecurityPanel } from "../components/security-panel";
import { Countdowns } from "../components/countdowns";
import { Panel, SectionTitle, Tag } from "../components/ui/kit";

const LINKS = [
  {
    slot: 1,
    name: "ChatGPT",
    host: "chatgpt.com",
    url: "https://chatgpt.com",
    note: "Explain it, quiz me, check my reasoning",
    color: "#5CE6A8",
  },
  {
    slot: 2,
    name: "NAC GetSCL",
    host: "nac.getscl.com",
    url: "https://nac.getscl.com",
    note: "School portal: grades, homework, announcements",
    color: "#8CE8FF",
  },
  {
    slot: 3,
    name: "OneDrive",
    host: "onedrive.live.com",
    url: "https://onedrive.live.com",
    note: "Notes, worksheets and submissions",
    color: "#7FD4FF",
  },
  {
    slot: 4,
    name: "Narmer (NIC)",
    host: "nic.edu.eg",
    url: "https://nic.edu.eg",
    note: "School site, calendar and news",
    color: "#FFC663",
  },
  {
    slot: 5,
    name: "Canva",
    host: "canva.com",
    url: "https://www.canva.com",
    note: "Posters, slides and project design",
    color: "#5FE3D8",
  },
  {
    slot: 6,
    name: "Runable",
    host: "runable.com",
    url: "https://runable.com",
    note: "Build and automate the boring parts",
    color: "#B79CFF",
  },
  {
    slot: 7,
    name: "HMH",
    host: "hmhco.com",
    url: "https://hmhco.com",
    note: "Textbooks and online assignments",
    color: "#FF8FA8",
  },
  {
    slot: 8,
    name: "Turnitin",
    host: "turnitin.com",
    url: "https://turnitin.com",
    note: "Hand in essays and check similarity",
    color: "#9BE86B",
  },
  {
    slot: 9,
    name: "Sadlier",
    host: "sadlierconnect.com",
    url: "https://sadlierconnect.com/@FOR4279859",
    note: "Vocabulary and grammar practice",
    color: "#FFAE7A",
  },
];

export default function ResourcesPage() {
  return (
    <div className="rise space-y-5">
      <div className="text-center sm:text-left">
        <div className="label-micro">Resources</div>
        <h1 className="pixel ice-glow mt-2 text-2xl leading-tight text-icebright sm:text-[34px]">
          START WORK NOW
        </h1>
        <p className="mt-2 text-[13px] text-fgmuted">
          Everything you open on a school night, in one row. Finish here, then go
          play.
        </p>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {LINKS.map((link) => (
          <a
            key={link.slot}
            href={link.url}
            target="_blank"
            rel="noreferrer"
            className="block-panel group flex items-start gap-3 p-4 transition-all duration-150 hover:-translate-y-0.5"
            style={{ borderLeft: `3px solid ${link.color}` }}
          >
            <span
              className="pixel grid h-9 w-9 shrink-0 place-items-center rounded-[2px] border text-[12px]"
              style={{
                color: link.color,
                borderColor: `color-mix(in srgb, ${link.color} 45%, transparent)`,
                background: `color-mix(in srgb, ${link.color} 12%, transparent)`,
              }}
            >
              {link.slot}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5">
                <span className="pixel text-[12px] text-icebright uppercase">
                  {link.name}
                </span>
                <ArrowUpRight
                  size={13}
                  strokeWidth={2.6}
                  className="text-fgmuted transition-colors group-hover:text-ice"
                />
              </span>
              <span className="mt-1.5 block text-[11.5px] text-fgmuted">
                {link.note}
              </span>
              <span className="mt-2 block">
                <Tag color={link.color}>{link.host}</Tag>
              </span>
            </span>
          </a>
        ))}
      </div>

      <Panel>
        <SectionTitle icon={<Compass size={13} strokeWidth={2.4} />}>
          Before you log off
        </SectionTitle>
        <Countdowns />
        <ul className="mt-4 space-y-2 text-[12.5px] text-fgmuted">
          <li className="flex gap-2">
            <span className="mt-1.5 block h-1.5 w-1.5 shrink-0 bg-ice" />
            Check the tonight list on Home — if it is empty, the day is cleared.
          </li>
          <li className="flex gap-2">
            <span className="mt-1.5 block h-1.5 w-1.5 shrink-0 bg-emerald2" />
            Log sleep and time off in Balance so the week does not turn into one
            long study session.
          </li>
          <li className="flex gap-2">
            <span className="mt-1.5 block h-1.5 w-1.5 shrink-0 bg-gold" />
            Add tomorrow's homework in Planner while you still remember it.
          </li>
        </ul>
      </Panel>

      <SecurityPanel />
    </div>
  );
}

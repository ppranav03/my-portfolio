import Image, { type StaticImageData } from "next/image";
import { FaArrowUpRightFromSquare, FaGithub } from "react-icons/fa6";
import { SiDevpost } from "react-icons/si";
import resumeExtension from "@/components/images/resume-extension.png";
import aviateAI from "@/components/images/aviate-ai.jpg";
import gmap from "@/components/images/gmap.png";
import wineML from "@/components/images/wine-ml.png";
import murmur from "@/components/images/murmur.jpg"; // Photo by Jonathan Kemper on Unsplash (Unsplash License)
import cardGallery from "@/components/images/card-gallery.png";

// The `?` means a prop is optional. Leave out `image` and the card just has no picture.
type ProjectCardProps = {
  title: string;
  description: string;
  image?: string | StaticImageData; // an imported image, or a path inside /public like "/projects/my-app.png"
  imageAlt?: string; // describe the image for screen readers
  link?: { label: string; href: string }; // e.g. { label: "GitHub", href: "https://github.com/..." }
  liveUrl?: string; // where the project is hosted, shown as a "Live site" link next to `link`
};

// Pick an icon based on where the link goes
function LinkIcon({ href }: { href: string }) {
  if (href.includes("github.com")) return <FaGithub className="size-4" />;
  if (href.includes("devpost.com")) return <SiDevpost className="size-4" />;
  return <FaArrowUpRightFromSquare className="size-3.5" />;
}

// A simple card for one project. Copy it, or turn the list below into data.
function ProjectCard({ title, description, image, imageAlt, link, liveUrl }: ProjectCardProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-black/10 transition-colors hover:border-accent">
      {/* Only show the image box if an image was passed in */}
      {image && (
        // aspect-video keeps every image the same 16:9 shape.
        // `relative` is required because <Image fill> fills its nearest positioned parent.
        <div className="relative aspect-video bg-black/5">
          <Image
            src={image}
            alt={imageAlt ?? title}
            fill // stretch to fill the box above
            className="object-cover object-top" // crop instead of squishing, keeping the top visible
            sizes="(min-width: 768px) 50vw, 100vw" // half the screen on desktop (2 columns), full on phones
          />
        </div>
      )}

      <div className="p-6">
        <h3 className="text-xl font-bold">{title}</h3>
        <p className="mt-2 text-muted">{description}</p>

        {/* The links sit in one row; flex-wrap moves the second one down if the card is narrow */}
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-bold text-accent hover:underline"
            >
              <FaArrowUpRightFromSquare className="size-3.5" />
              Live site
            </a>
          )}
          {link && (
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-bold text-accent hover:underline"
            >
              <LinkIcon href={link.href} />
              {link.label}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="mx-auto max-w-5xl px-6 py-32">
      <h2 className="text-4xl font-bold">Projects</h2>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {/* TODO: add your project cards here. To add a picture, put it in public/projects/ and pass its path: */}
        {/* <ProjectCard title="My App" description="..." image="/projects/my-app.png" imageAlt="Home screen of My App" /> */}
        <ProjectCard
          title="Murmur"
          image={murmur}
          imageAlt="A laptop screen showing the ChatGPT announcement page"
          description="What are people talking about in tech right now? A multi-agent assistant that answers questions about the latest tech news and points back to where each answer came from, built with retrieval-augmented generation, a vector database, and large language models."
          link={{ label: "GitHub", href: "https://github.com/ppranav03/murmur" }}
          liveUrl="https://murmur-chat.streamlit.app/"
        />
        <ProjectCard
          title="Referral Finder"
          description="A Chrome extension and web dashboard, powered by AI web scraping and clustering, that finds LinkedIn referrals and organizes job postings to make job hunting easier."
          image={resumeExtension}
          imageAlt="Referral Finder's Clusters tab, showing saved jobs grouped into Full Stack Cloud Engineering and General Software Engineering on a job map"
          link={{ label: "GitHub", href: "https://github.com/ppranav03/resume_extension" }}
        />
        <ProjectCard
          title="GMAP: Agentic Penetration Testing"
          image={gmap}
          description="An AI agent that searches computer systems for security weaknesses, built as a Virginia Tech capstone with Boeing. It chooses each next step based on what the last tool found, and waits for a human to approve any exploit before running it."
          link={{ label: "GitHub", href: "https://github.com/ameyadeshmukh/GMAP/tree/pranav-sprint5" }}
        />
        <ProjectCard
          title="Aviate.ai"
          image={aviateAI}
          description="A hackathon app built in 36 hours that identifies birds by their calls while you hike and saves sightings for researchers. Built with React, Material UI, Flask, and MongoDB."
          link={{ label: "Devpost", href: "https://devpost.com/software/aviate-ai" }}
        />
        <ProjectCard
          title="Wine ML"
          image={wineML}
          description="A machine learning model that predicts a wine's price from its tasting notes. It combines reviews with details like region and grape variety, and compares several models to see which one predicts best."
          link={{ label: "GitHub", href: "https://github.com/ppranav03/wine_predictions_ml" }}
        />
        <ProjectCard
          title="Card Gallery"
          image={cardGallery}
          imageAlt="The Card Gallery site: a grid of photos styled as trading cards, with one card tilted and glowing under the cursor"
          description="A personal photo gallery styled as collectible trading cards, with holographic effects that react to your cursor and to tilting your phone. Built with plain HTML, CSS, and JavaScript."
          link={{ label: "GitHub", href: "https://github.com/ppranav03/card-gallery" }}
          liveUrl="https://ppranav03.github.io/card-gallery/"
        />
      </div>

      {/* TODO: try making the cards fade up as you scroll (copy the .reveal pattern from About.tsx) */}
    </section>
  );
}

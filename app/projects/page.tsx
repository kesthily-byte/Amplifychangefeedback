import ProjectsListing, {
  type ProjectListing,
} from "@/components/ProjectsListing";
import { supabase } from "@/lib/supabase";

export const revalidate = 3600;

export default async function ProjectsPage() {
  const { data, error } = await supabase
    .from("projects")
    .select(
      "id, slug, title, short_tagline, cover_image_url, donor_name, donor_logo_url, current_stage, progress_percent, display_order",
    )
    .order("display_order", { ascending: true });

  if (error) {
    return (
      <main id="main-content" className="grid min-h-[70vh] place-items-center bg-slate-50 px-6">
        <p role="alert" className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-rose-800">
          Project information could not be loaded. Please try again later.
        </p>
      </main>
    );
  }

  return <ProjectsListing projects={(data ?? []) as ProjectListing[]} />;
}

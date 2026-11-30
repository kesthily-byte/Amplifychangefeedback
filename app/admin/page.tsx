"use client";

import {
  ArrowUpRight,
  Check,
  FileText,
  ImagePlus,
  LoaderCircle,
  LockKeyhole,
  LogOut,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";
import {
  BHUTAN_DZONGKHAGS,
  supabase,
  type ImpactStat,
  type Project,
  type ProjectGalleryItem,
  type ProjectReport,
  type UpcomingActivity,
} from "@/lib/supabase";

type AdminTab = "overview" | "objectives" | "media";

const inputClass =
  "mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10";
const buttonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-60";

function makeSlug(value: string) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .trim()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatFileSize(size: number) {
  return size >= 1024 * 1024
    ? `${(size / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(size / 1024))} KB`;
}

async function uploadFile(bucket: string, file: File, projectId: string) {
  const extension = file.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "");
  const path = `${projectId}/${crypto.randomUUID()}${extension ? `.${extension}` : ""}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    contentType: file.type || undefined,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw error;

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  if (!data.publicUrl) throw new Error("Could not retrieve the uploaded file URL.");
  return data.publicUrl;
}

function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="block text-sm font-semibold text-slate-800">
      {label}
      {children}
      {hint && <span className="mt-1.5 block text-xs font-normal text-slate-500">{hint}</span>}
    </label>
  );
}

function TextArea({
  value,
  onChange,
  rows = 4,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <textarea
      className={`${inputClass} resize-y`}
      rows={rows}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
    />
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">{eyebrow}</p>
      <h2 className="mt-1.5 text-xl font-bold tracking-tight text-slate-950">{title}</h2>
      <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
    </div>
  );
}

function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center text-sm text-slate-500">
      {children}
    </div>
  );
}

export default function AdminPage() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [project, setProject] = useState<Project | null>(null);
  const [selectedId, setSelectedId] = useState("");
  const mediaRequestRef = useRef(0);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [tab, setTab] = useState<AdminTab>("overview");
  const [gallery, setGallery] = useState<ProjectGalleryItem[]>([]);
  const [reports, setReports] = useState<ProjectReport[]>([]);
  const [galleryCaption, setGalleryCaption] = useState("");
  const [galleryDzongkhag, setGalleryDzongkhag] = useState(BHUTAN_DZONGKHAGS[0]);
  const [reportTitle, setReportTitle] = useState("");
  const [quarterLabel, setQuarterLabel] = useState("");
  const [galleryLoading, setGalleryLoading] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setUserEmail(session?.user.email ?? null);
      if (active) {
        setAuthLoading(false);
        setProjectsLoading(Boolean(session));
        if (!session) {
          setProjects([]);
          setProject(null);
          setSelectedId("");
          setGallery([]);
          setReports([]);
        }
      }
    });

    void supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;
      if (sessionError) setError(sessionError.message);
      setUserEmail(data.session?.user.email ?? null);
      setProjectsLoading(Boolean(data.session));
      setAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!userEmail) return;

    let active = true;
    void (async () => {
      try {
        const { data, error: queryError } = await supabase
          .from("projects")
          .select("*")
          .order("display_order", { ascending: true });
        if (!active) return;
        if (queryError) {
          setError(queryError.message);
          setProjects([]);
        } else {
          const rows = data ?? [];
          setProjects(rows);
          const initialProject = rows[0] ?? null;
          setProject(initialProject);
          setSelectedId(initialProject?.id ?? "");
          if (initialProject) void loadProjectMedia(initialProject.id);
        }
      } catch (fetchError) {
        if (!active) return;
        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Unable to load projects.",
        );
        setProjects([]);
      } finally {
        if (active) setProjectsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [userEmail]);

  async function loadProjectMedia(id: string) {
    const requestId = ++mediaRequestRef.current;
    setGallery([]);
    setReports([]);
    try {
      const [galleryResult, reportResult] = await Promise.all([
        supabase.from("project_gallery").select("*").eq("project_id", id),
        supabase.from("project_reports").select("*").eq("project_id", id),
      ]);
      if (requestId !== mediaRequestRef.current) return;
      if (galleryResult.error) setError(galleryResult.error.message);
      else setGallery(galleryResult.data ?? []);
      if (reportResult.error) setError(reportResult.error.message);
      else setReports(reportResult.data ?? []);
    } catch (fetchError) {
      if (requestId !== mediaRequestRef.current) return;
      setError(
        fetchError instanceof Error
          ? fetchError.message
          : "Unable to load project reports and gallery.",
      );
    }
  }

  function updateProject<K extends keyof Project>(key: K, value: Project[K]) {
    setProject((current) => (current ? { ...current, [key]: value } : current));
    setNotice("");
  }

  async function handleSelectProject(id: string) {
    const chosen = projects.find((item) => item.id === id);
    if (!chosen || id === selectedId) return;
    setSelectedId(id);
    setProject({
      ...chosen,
      objectives: chosen.objectives || [],
      activities: chosen.activities || [],
      upcoming_activities: chosen.upcoming_activities || [],
      active_dzongkhags: chosen.active_dzongkhags || [],
      impact_stats: chosen.impact_stats || [],
    });
    setNotice("");
    setError("");
    await loadProjectMedia(id);
  }

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoginLoading(true);
    const { data, error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoginLoading(false);
    if (loginError) {
      setError(loginError.message);
      return;
    }
    setProjectsLoading(true);
    setUserEmail(data.user.email ?? email);
    setPassword("");
  }

  async function handleSignOut() {
    setError("");
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) {
      setError(signOutError.message);
      return;
    }
    setUserEmail(null);
    setProject(null);
    setSelectedId("");
    setProjects([]);
    setGallery([]);
    setReports([]);
    setNotice("");
  }

  async function handleCreateProject() {
    setError("");
    setNotice("");
    setWorking(true);
    const title = "New Project";
    const nextOrder = Math.max(0, ...projects.map((item) => item.display_order ?? 0)) + 1;
    const slug = `${makeSlug(title)}-${crypto.randomUUID().slice(0, 8)}`;
    const startDate = new Date();
    const endDate = new Date(startDate);
    endDate.setFullYear(endDate.getFullYear() + 1);
    const { data, error: insertError } = await supabase
      .from("projects")
      .insert({
        title,
        slug,
        donor_name: "",
        start_date: startDate.toISOString().slice(0, 10),
        end_date: endDate.toISOString().slice(0, 10),
        current_stage: "Planning",
        progress_percent: 0,
        display_order: nextOrder,
        short_tagline: "",
        cover_image_url: null,
        donor_logo_url: null,
        budget: "",
        officer_name: "",
        officer_role: "",
        officer_email: "",
        officer_phone: "",
        description: "",
        goal: "",
        objectives: [],
        activities: [],
        active_dzongkhags: [],
        impact_stats: [],
        upcoming_activities: [],
      })
      .select("*")
      .single();
    setWorking(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    if (!data) {
      setError("The new project was not returned by the database.");
      return;
    }

    setProjects((current) => [...current, data].sort((a, b) => a.display_order - b.display_order));
    setProject(data);
    setSelectedId(data.id);
    setGallery([]);
    setReports([]);
    setTab("overview");
    setNotice("Project created. Add its details, then save your changes.");
  }

  async function handleSave() {
    if (!project) return;
    setError("");
    setNotice("");
    setSaving(true);
    const { id, ...values } = project;
    const { data, error: saveError } = await supabase
      .from("projects")
      .update(values)
      .eq("id", id)
      .select("*")
      .single();
    setSaving(false);
    if (saveError) {
      setError(saveError.message);
      return;
    }
    if (!data) {
      setError("The project update was not returned by the database.");
      return;
    }
    setProject(data);
    setProjects((current) =>
      current
        .map((item) => (item.id === data.id ? data : item))
        .sort((a, b) => a.display_order - b.display_order),
    );
    setNotice("Changes saved successfully.");
  }

  async function handleImageUpload(
    event: ChangeEvent<HTMLInputElement>,
    field: "cover_image_url" | "donor_logo_url",
  ) {
    const file = event.target.files?.[0];
    if (!file || !project) return;
    event.target.value = "";
    setError("");
    setWorking(true);
    try {
      const url = await uploadFile("project-media", file, project.id);
      updateProject(field, url);
      setNotice("Image uploaded. Save changes to publish the new URL.");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Image upload failed.");
    } finally {
      setWorking(false);
    }
  }

  async function handleActivityImageUpload(
    event: ChangeEvent<HTMLInputElement>,
    index: number,
  ) {
    const file = event.target.files?.[0];
    if (!file || !project) return;
    event.target.value = "";
    setError("");
    setWorking(true);
    try {
      const url = await uploadFile("project-media", file, project.id);
      const activities = [...(project.activities ?? [])];
      activities[index] = { ...activities[index], image_url: url };
      updateProject("activities", activities);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Image upload failed.");
    } finally {
      setWorking(false);
    }
  }

  async function handleGalleryUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !project) return;
    event.target.value = "";
    setError("");
    setGalleryLoading(true);
    try {
      const imageUrl = await uploadFile("project-media", file, project.id);
      const { data, error: insertError } = await supabase
        .from("project_gallery")
        .insert({
          project_id: project.id,
          image_url: imageUrl,
          caption: galleryCaption.trim(),
          dzongkhag: galleryDzongkhag,
        })
        .select("*")
        .single();
      if (insertError) throw insertError;
      if (!data) throw new Error("The new gallery photo was not returned by the database.");
      setGallery((current) => [data, ...current]);
      setGalleryCaption("");
      setNotice("Photo added to the project gallery.");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Photo upload failed.");
    } finally {
      setGalleryLoading(false);
    }
  }

  async function handleReportUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !project) return;
    event.target.value = "";
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Choose a PDF file for a quarterly report.");
      return;
    }
    if (!reportTitle.trim() || !quarterLabel.trim()) {
      setError("Enter a report title and quarter before uploading the PDF.");
      return;
    }
    setError("");
    setReportLoading(true);
    try {
      const fileUrl = await uploadFile("project-reports", file, project.id);
      const { data, error: insertError } = await supabase
        .from("project_reports")
        .insert({
          project_id: project.id,
          title: reportTitle.trim(),
          quarter_label: quarterLabel.trim(),
          file_url: fileUrl,
          file_size: formatFileSize(file.size),
        })
        .select("*")
        .single();
      if (insertError) throw insertError;
      if (!data) throw new Error("The new report was not returned by the database.");
      setReports((current) => [data, ...current]);
      setReportTitle("");
      setQuarterLabel("");
      setNotice("Quarterly report uploaded.");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Report upload failed.");
    } finally {
      setReportLoading(false);
    }
  }

  async function deleteGalleryItem(item: ProjectGalleryItem) {
    setError("");
    const { error: deleteError } = await supabase
      .from("project_gallery")
      .delete()
      .eq("id", item.id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    setGallery((current) => current.filter((entry) => entry.id !== item.id));
    setNotice("Gallery photo removed.");
  }

  async function deleteReport(item: ProjectReport) {
    setError("");
    const { error: deleteError } = await supabase
      .from("project_reports")
      .delete()
      .eq("id", item.id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    setReports((current) => current.filter((entry) => entry.id !== item.id));
    setNotice("Quarterly report removed.");
  }

  if (authLoading) {
    return (
      <main className="grid min-h-[65vh] place-items-center bg-slate-50 px-4">
        <div className="flex items-center gap-3 text-sm font-semibold text-slate-600">
          <LoaderCircle aria-hidden="true" className="size-5 animate-spin text-teal-700" />
          Checking your session…
        </div>
      </main>
    );
  }

  if (!userEmail) {
    return (
      <main id="main-content" className="flex min-h-[75vh] items-center justify-center bg-slate-50 px-4 py-14">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-900/5 sm:p-9">
          <div className="grid size-12 place-items-center rounded-2xl bg-teal-950 text-white">
            <ShieldCheck aria-hidden="true" className="size-6" />
          </div>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-teal-800">Lhak-Sam · Admin</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Project dashboard</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Sign in with your authorized project officer account to manage project information.
          </p>

          {error && (
            <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-7 space-y-4">
            <Field label="Email address">
              <input
                className={inputClass}
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@organization.org"
              />
            </Field>
            <Field label="Password">
              <input
                className={inputClass}
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
              />
            </Field>
            <button type="submit" disabled={loginLoading} className={`${buttonClass} mt-2 w-full bg-teal-800 text-white hover:bg-teal-900`}>
              {loginLoading ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <LockKeyhole aria-hidden="true" className="size-4" />}
              {loginLoading ? "Signing in…" : "Sign in securely"}
            </button>
          </form>
          <p className="mt-5 text-center text-xs text-slate-500">
            Access is limited to accounts authorized by your administrator.
          </p>
        </div>
      </main>
    );
  }

  const tabs: { id: AdminTab; label: string; number: string }[] = [
    { id: "overview", label: "Overview, timeline & map", number: "01" },
    { id: "objectives", label: "Objectives, activities & impact", number: "02" },
    { id: "media", label: "Activity pictures & reports", number: "03" },
  ];

  return (
    <main id="main-content" className="min-h-screen bg-slate-50 pb-14">
      <div className="border-b border-teal-900/20 bg-teal-950 text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-7 sm:px-6 sm:py-9 lg:flex-row lg:items-end lg:justify-between lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-200">Project officer workspace</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Admin dashboard</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-teal-100">
              Keep project information, activity photos, and quarterly reports up to date.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-teal-100">
            <span className="grid size-8 place-items-center rounded-full bg-white/10">
              <ShieldCheck aria-hidden="true" className="size-4" />
            </span>
            Signed in as <span className="font-semibold text-white">{userEmail}</span>
          </div>
        </div>
      </div>

      <div className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-xs">
        <div className="relative z-30 mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:max-w-xl">
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Select project to edit"
            >
              {projects.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === selectedId}
                  disabled={projectsLoading}
                  onClick={() => handleSelectProject(item.id)}
                  className={`shrink-0 rounded-xl px-3.5 py-2 text-xs sm:text-sm ${
                    item.id === selectedId
                      ? "bg-[#0b3b24] font-semibold text-white shadow-xs"
                      : "bg-slate-100 font-medium text-slate-700 transition hover:bg-slate-200"
                  }`}
                >
                  {item.title || "Untitled project"}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleCreateProject}
              disabled={working}
              className={`${buttonClass} shrink-0 border border-teal-800 text-teal-900 hover:bg-teal-50`}
            >
              <Plus aria-hidden="true" className="size-4" />
              <span className="hidden sm:inline">New Project</span>
              <span className="sm:hidden">New</span>
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSignOut}
              className={`${buttonClass} text-slate-700 hover:bg-slate-100`}
            >
              <LogOut aria-hidden="true" className="size-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={!project || saving}
              className={`${buttonClass} bg-teal-800 text-white shadow-sm hover:bg-teal-900`}
            >
              {saving ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Save aria-hidden="true" className="size-4" />}
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {(error || notice) && (
          <div
            role={error ? "alert" : "status"}
            className={`mb-5 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
              error ? "border-rose-200 bg-rose-50 text-rose-800" : "border-emerald-200 bg-emerald-50 text-emerald-900"
            }`}
          >
            {error ? <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" /> : <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0" />}
            <span>{error || notice}</span>
          </div>
        )}

        {projectsLoading && !project ? (
          <div className="flex min-h-72 items-center justify-center gap-3 text-sm text-slate-600">
            <LoaderCircle aria-hidden="true" className="size-5 animate-spin text-teal-700" />
            Loading projects…
          </div>
        ) : !project ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <h2 className="text-xl font-bold text-slate-900">No projects to manage yet</h2>
            <p className="mt-2 text-sm text-slate-600">Create a project to start adding its public information.</p>
          </div>
        ) : (
          <div key={selectedId}>
            <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex sm:items-center sm:justify-between sm:gap-5">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Editing project</p>
                <p className="mt-1 truncate text-lg font-bold text-slate-950">{project.title || "Untitled project"}</p>
              </div>
              <div className="mt-3 flex items-center gap-2 sm:mt-0">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-900">
                  <span className="size-1.5 rounded-full bg-teal-700" />
                  {project.current_stage || "Stage not set"}
                </span>
                <span className="text-sm font-bold tabular-nums text-slate-700">{project.progress_percent ?? 0}%</span>
              </div>
            </div>

            <div className="mb-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
              <div className="flex min-w-max gap-1" role="tablist" aria-label="Project editor sections">
                {tabs.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={tab === item.id}
                    onClick={() => setTab(item.id)}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition sm:px-4 ${
                      tab === item.id ? "bg-teal-950 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                    }`}
                  >
                    <span className={`text-xs ${tab === item.id ? "text-teal-200" : "text-slate-400"}`}>{item.number}</span>
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {tab === "overview" && (
              <div className="space-y-5">
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                  <SectionHeading
                    eyebrow="Project profile"
                    title="Overview & timeline"
                    description="Core details shown across the public project pages."
                  />
                  <div className="grid gap-5 md:grid-cols-2">
                    <Field label="Project title">
                      <input className={inputClass} value={project.title ?? ""} onChange={(event) => updateProject("title", event.target.value)} placeholder="Project title" />
                    </Field>
                    <Field label="Donor name">
                      <input className={inputClass} value={project.donor_name ?? ""} onChange={(event) => updateProject("donor_name", event.target.value)} placeholder="Funding partner" />
                    </Field>
                    <Field label="Short tagline">
                      <input className={inputClass} value={project.short_tagline ?? ""} onChange={(event) => updateProject("short_tagline", event.target.value)} placeholder="A short introduction to the project" />
                    </Field>
                    <Field label="Current stage">
                      <input className={inputClass} value={project.current_stage ?? ""} onChange={(event) => updateProject("current_stage", event.target.value)} placeholder="e.g. Community outreach" />
                    </Field>
                    <Field label="Start date">
                      <input className={inputClass} type="date" value={project.start_date ?? ""} onChange={(event) => updateProject("start_date", event.target.value)} />
                    </Field>
                    <Field label="End date">
                      <input className={inputClass} type="date" value={project.end_date ?? ""} onChange={(event) => updateProject("end_date", event.target.value)} />
                    </Field>
                    <Field label={`Progress · ${project.progress_percent ?? 0}%`}>
                      <input
                        className="mt-4 w-full accent-teal-800"
                        type="range"
                        min={0}
                        max={100}
                        value={project.progress_percent ?? 0}
                        onChange={(event) => updateProject("progress_percent", Number(event.target.value))}
                        aria-label="Project progress percentage"
                      />
                      <div className="mt-1 flex justify-between text-xs text-slate-500"><span>0%</span><span>100%</span></div>
                    </Field>
                    <Field label="Budget">
                      <input className={inputClass} value={project.budget ?? ""} onChange={(event) => updateProject("budget", event.target.value)} placeholder="e.g. Nu. 2,500,000" />
                    </Field>
                    <Field label="Project officer">
                      <input className={inputClass} value={project.officer_name ?? ""} onChange={(event) => updateProject("officer_name", event.target.value)} placeholder="Officer name" />
                    </Field>
                    <Field label="Officer email">
                      <input className={inputClass} type="email" value={project.officer_email ?? ""} onChange={(event) => updateProject("officer_email", event.target.value)} placeholder="officer@organization.org" />
                    </Field>
                    <Field label="Officer phone">
                      <input className={inputClass} type="tel" value={project.officer_phone ?? ""} onChange={(event) => updateProject("officer_phone", event.target.value)} placeholder="+975 …" />
                    </Field>
                  </div>
                  <div className="mt-5 grid gap-5 md:grid-cols-2">
                    <Field label="Project description">
                      <TextArea value={project.description ?? ""} onChange={(value) => updateProject("description", value)} placeholder="Describe the project and its approach." />
                    </Field>
                    <Field label="Project goal">
                      <TextArea value={project.goal ?? ""} onChange={(value) => updateProject("goal", value)} placeholder="What change is this project working toward?" />
                    </Field>
                  </div>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                  <SectionHeading
                    eyebrow="Images"
                    title="Project and donor imagery"
                    description="Upload public-facing images to the project-media bucket. Uploaded URLs are saved with the project when you save changes."
                  />
                  <div className="grid gap-5 md:grid-cols-2">
                    {([
                      { key: "cover_image_url", label: "Cover image" },
                      { key: "donor_logo_url", label: "Donor logo" },
                    ] as const).map(({ key, label }) => (
                      <div key={key} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                        <p className="text-sm font-semibold text-slate-800">{label}</p>
                        {project[key] ? (
                          <Image src={project[key] ?? ""} alt={`${label} preview`} width={640} height={320} sizes="(max-width: 1024px) 100vw, 640px" className="mt-3 h-40 w-full rounded-xl border border-slate-200 bg-white object-contain" />
                        ) : (
                          <div className="mt-3 grid h-40 place-items-center rounded-xl border border-dashed border-slate-300 bg-white text-sm text-slate-400">No image uploaded</div>
                        )}
                        <label className={`${buttonClass} mt-3 w-full cursor-pointer border border-slate-300 bg-white text-slate-800 hover:bg-slate-100`}>
                          <Upload aria-hidden="true" className="size-4" />
                          Upload {label.toLowerCase()}
                          <input
                            className="sr-only"
                            type="file"
                            accept="image/*"
                            disabled={working}
                            onChange={(event) => void handleImageUpload(event, key)}
                          />
                        </label>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                  <SectionHeading
                    eyebrow="Project coverage"
                    title="Active Dzongkhags"
                    description="Select the Dzongkhags where this project is active."
                  />
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    {BHUTAN_DZONGKHAGS.map((dzongkhag) => {
                      const checked = (project.active_dzongkhags ?? []).includes(dzongkhag);
                      return (
                        <label key={dzongkhag} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition ${checked ? "border-teal-700 bg-teal-50 font-semibold text-teal-950" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}>
                          <input
                            type="checkbox"
                            className="size-4 accent-teal-800"
                            checked={checked}
                            onChange={() => {
                              const current = project.active_dzongkhags ?? [];
                              updateProject(
                                "active_dzongkhags",
                                checked ? current.filter((name) => name !== dzongkhag) : [...current, dzongkhag],
                              );
                            }}
                          />
                          {dzongkhag}
                        </label>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {tab === "objectives" && (
              <div className="space-y-5">
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <SectionHeading
                      eyebrow="Join the conversation"
                      title="Upcoming Activities"
                      description="Share upcoming events and who can take part."
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateProject("upcoming_activities", [
                          ...(project.upcoming_activities ?? []),
                          {
                            title: "",
                            status: "Upcoming",
                            date: "",
                            location: "",
                            description: "",
                            audience: "",
                          },
                        ])
                      }
                      className={`${buttonClass} shrink-0 border border-teal-800 text-teal-900 hover:bg-teal-50`}
                    >
                      <Plus aria-hidden="true" className="size-4" /> Add Upcoming
                      Activity
                    </button>
                  </div>
                  {(project.upcoming_activities ?? []).length === 0 ? (
                    <EmptyState>
                      No upcoming activities added. Use “Add Upcoming Activity”
                      to get started.
                    </EmptyState>
                  ) : (
                    <div className="space-y-4">
                      {(project.upcoming_activities ?? []).map(
                        (activity, index) => (
                          <article
                            key={`upcoming-activity-${index}`}
                            className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <p className="text-xs font-bold uppercase tracking-wider text-teal-800">
                                Upcoming activity{" "}
                                {String(index + 1).padStart(2, "0")}
                              </p>
                              <button
                                type="button"
                                aria-label={`Remove upcoming activity ${index + 1}`}
                                onClick={() =>
                                  updateProject(
                                    "upcoming_activities",
                                    (project.upcoming_activities ?? []).filter(
                                      (_, itemIndex) => itemIndex !== index,
                                    ),
                                  )
                                }
                                className="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-rose-100 hover:text-rose-700"
                              >
                                <Trash2
                                  aria-hidden="true"
                                  className="size-4"
                                />
                              </button>
                            </div>
                            <div className="mt-3 grid gap-4 sm:grid-cols-2">
                              <Field label="Title">
                                <input
                                  className={inputClass}
                                  value={activity.title ?? ""}
                                  onChange={(event) => {
                                    const upcomingActivities: UpcomingActivity[] =
                                      [
                                        ...(project.upcoming_activities ?? []),
                                      ];
                                    upcomingActivities[index] = {
                                      ...upcomingActivities[index],
                                      title: event.target.value,
                                    };
                                    updateProject(
                                      "upcoming_activities",
                                      upcomingActivities,
                                    );
                                  }}
                                  placeholder="Activity title"
                                />
                              </Field>
                              <Field label="Status">
                                <input
                                  className={inputClass}
                                  value={activity.status ?? ""}
                                  onChange={(event) => {
                                    const upcomingActivities: UpcomingActivity[] =
                                      [
                                        ...(project.upcoming_activities ?? []),
                                      ];
                                    upcomingActivities[index] = {
                                      ...upcomingActivities[index],
                                      status: event.target.value,
                                    };
                                    updateProject(
                                      "upcoming_activities",
                                      upcomingActivities,
                                    );
                                  }}
                                  placeholder="Upcoming"
                                />
                              </Field>
                              <Field label="Date">
                                <input
                                  className={inputClass}
                                  value={activity.date ?? ""}
                                  onChange={(event) => {
                                    const upcomingActivities: UpcomingActivity[] =
                                      [
                                        ...(project.upcoming_activities ?? []),
                                      ];
                                    upcomingActivities[index] = {
                                      ...upcomingActivities[index],
                                      date: event.target.value,
                                    };
                                    updateProject(
                                      "upcoming_activities",
                                      upcomingActivities,
                                    );
                                  }}
                                  placeholder="10 December 2026"
                                />
                              </Field>
                              <Field label="Location">
                                <input
                                  className={inputClass}
                                  value={activity.location ?? ""}
                                  onChange={(event) => {
                                    const upcomingActivities: UpcomingActivity[] =
                                      [
                                        ...(project.upcoming_activities ?? []),
                                      ];
                                    upcomingActivities[index] = {
                                      ...upcomingActivities[index],
                                      location: event.target.value,
                                    };
                                    updateProject(
                                      "upcoming_activities",
                                      upcomingActivities,
                                    );
                                  }}
                                  placeholder="Thimphu"
                                />
                              </Field>
                              <Field label="Description">
                                <TextArea
                                  rows={3}
                                  value={activity.description ?? ""}
                                  onChange={(value) => {
                                    const upcomingActivities: UpcomingActivity[] =
                                      [
                                        ...(project.upcoming_activities ?? []),
                                      ];
                                    upcomingActivities[index] = {
                                      ...upcomingActivities[index],
                                      description: value,
                                    };
                                    updateProject(
                                      "upcoming_activities",
                                      upcomingActivities,
                                    );
                                  }}
                                  placeholder="Describe this activity"
                                />
                              </Field>
                              <Field label="Who can join">
                                <TextArea
                                  rows={3}
                                  value={activity.audience ?? ""}
                                  onChange={(value) => {
                                    const upcomingActivities: UpcomingActivity[] =
                                      [
                                        ...(project.upcoming_activities ?? []),
                                      ];
                                    upcomingActivities[index] = {
                                      ...upcomingActivities[index],
                                      audience: value,
                                    };
                                    updateProject(
                                      "upcoming_activities",
                                      upcomingActivities,
                                    );
                                  }}
                                  placeholder="Who is welcome to participate?"
                                />
                              </Field>
                            </div>
                          </article>
                        ),
                      )}
                    </div>
                  )}
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <SectionHeading eyebrow="What the project will do" title="Objectives" description="Add the outcomes or objectives that guide this project." />
                    <button type="button" onClick={() => updateProject("objectives", [...(project.objectives ?? []), ""])} className={`${buttonClass} shrink-0 border border-teal-800 text-teal-900 hover:bg-teal-50`}>
                      <Plus aria-hidden="true" className="size-4" /> Add objective
                    </button>
                  </div>
                  {(project.objectives ?? []).length === 0 ? (
                    <EmptyState>No objectives added. Use “Add objective” to get started.</EmptyState>
                  ) : (
                    <div className="space-y-3">
                      {(project.objectives ?? []).map((objective, index) => (
                        <div key={`objective-${index}`} className="flex items-start gap-3">
                          <span className="mt-3 grid size-7 shrink-0 place-items-center rounded-full bg-teal-50 text-xs font-bold text-teal-900">{String(index + 1).padStart(2, "0")}</span>
                          <textarea
                            className={`${inputClass} mt-0`}
                            rows={2}
                            value={objective}
                            aria-label={`Objective ${index + 1}`}
                            onChange={(event) => {
                              const objectives = [...(project.objectives ?? [])];
                              objectives[index] = event.target.value;
                              updateProject("objectives", objectives);
                            }}
                            placeholder="Describe an objective"
                          />
                          <button
                            type="button"
                            aria-label={`Remove objective ${index + 1}`}
                            onClick={() => updateProject("objectives", (project.objectives ?? []).filter((_, itemIndex) => itemIndex !== index))}
                            className="mt-1 grid size-10 shrink-0 place-items-center rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                          >
                            <Trash2 aria-hidden="true" className="size-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <SectionHeading eyebrow="How objectives are delivered" title="Activities" description="Describe the activities and optionally attach a supporting image to each." />
                    <button
                      type="button"
                      onClick={() => updateProject("activities", [...(project.activities ?? []), { title: "", description: "", image_url: "" }])}
                      className={`${buttonClass} shrink-0 border border-teal-800 text-teal-900 hover:bg-teal-50`}
                    >
                      <Plus aria-hidden="true" className="size-4" /> Add activity
                    </button>
                  </div>
                  {(project.activities ?? []).length === 0 ? (
                    <EmptyState>No activities added. Use “Add activity” to get started.</EmptyState>
                  ) : (
                    <div className="space-y-4">
                      {(project.activities ?? []).map((activity, index) => (
                        <article key={`activity-${index}`} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-xs font-bold uppercase tracking-wider text-teal-800">Activity {String(index + 1).padStart(2, "0")}</p>
                            <button
                              type="button"
                              aria-label={`Remove activity ${index + 1}`}
                              onClick={() => updateProject("activities", (project.activities ?? []).filter((_, itemIndex) => itemIndex !== index))}
                              className="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-rose-100 hover:text-rose-700"
                            >
                              <Trash2 aria-hidden="true" className="size-4" />
                            </button>
                          </div>
                          <div className="mt-3 grid gap-4 md:grid-cols-2">
                            <Field label="Activity title">
                              <input className={inputClass} value={activity.title ?? ""} onChange={(event) => {
                                const activities = [...(project.activities ?? [])];
                                activities[index] = { ...activities[index], title: event.target.value };
                                updateProject("activities", activities);
                              }} placeholder="Activity title" />
                            </Field>
                            <Field label="Description">
                              <TextArea rows={3} value={activity.description ?? ""} onChange={(value) => {
                                const activities = [...(project.activities ?? [])];
                                activities[index] = { ...activities[index], description: value };
                                updateProject("activities", activities);
                              }} placeholder="Briefly describe this activity" />
                            </Field>
                          </div>
                          <div className="mt-4 flex flex-wrap items-center gap-4">
                            {activity.image_url && <Image src={activity.image_url} alt={`${activity.title || "Activity"} preview`} width={80} height={80} sizes="80px" className="size-20 rounded-xl border border-slate-200 bg-white object-cover" />}
                            <label className={`${buttonClass} cursor-pointer border border-slate-300 bg-white text-slate-800 hover:bg-slate-100`}>
                              <ImagePlus aria-hidden="true" className="size-4" />
                              {activity.image_url ? "Replace image" : "Upload image"}
                              <input className="sr-only" type="file" accept="image/*" disabled={working} onChange={(event) => void handleActivityImageUpload(event, index)} />
                            </label>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <SectionHeading eyebrow="Results" title="Impact statistics" description="Add the approved measures and values you want to display." />
                    <button type="button" onClick={() => updateProject("impact_stats", [...(project.impact_stats ?? []), { label: "", value: "" }])} className={`${buttonClass} shrink-0 border border-teal-800 text-teal-900 hover:bg-teal-50`}>
                      <Plus aria-hidden="true" className="size-4" /> Add statistic
                    </button>
                  </div>
                  {(project.impact_stats ?? []).length === 0 ? (
                    <EmptyState>No impact statistics added.</EmptyState>
                  ) : (
                    <div className="space-y-3">
                      {(project.impact_stats ?? []).map((stat, index) => (
                        <div key={`impact-${index}`} className="grid items-start gap-3 sm:grid-cols-[1fr_1fr_auto]">
                          <Field label="Label">
                            <input className={inputClass} value={stat.label ?? ""} onChange={(event) => {
                              const impactStats: ImpactStat[] = [...(project.impact_stats ?? [])];
                              impactStats[index] = { ...impactStats[index], label: event.target.value };
                              updateProject("impact_stats", impactStats);
                            }} placeholder="e.g. Community sessions" />
                          </Field>
                          <Field label="Value">
                            <input className={inputClass} value={stat.value ?? ""} onChange={(event) => {
                              const impactStats: ImpactStat[] = [...(project.impact_stats ?? [])];
                              impactStats[index] = { ...impactStats[index], value: event.target.value };
                              updateProject("impact_stats", impactStats);
                            }} placeholder="e.g. 24" />
                          </Field>
                          <button
                            type="button"
                            aria-label={`Remove impact statistic ${index + 1}`}
                            onClick={() => updateProject("impact_stats", (project.impact_stats ?? []).filter((_, itemIndex) => itemIndex !== index))}
                            className="mt-6 grid size-11 place-items-center rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                          >
                            <Trash2 aria-hidden="true" className="size-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {tab === "media" && (
              <div className="space-y-5">
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                  <SectionHeading eyebrow="Project gallery" title="Activity pictures" description="Add project photos, captions, and the Dzongkhag where they were taken." />
                  <div className="grid gap-4 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
                    <Field label="Caption">
                      <input className={inputClass} value={galleryCaption} onChange={(event) => setGalleryCaption(event.target.value)} placeholder="Describe this activity photo" />
                    </Field>
                    <Field label="Dzongkhag">
                      <select className={inputClass} value={galleryDzongkhag} onChange={(event) => setGalleryDzongkhag(event.target.value)}>
                        {BHUTAN_DZONGKHAGS.map((name) => <option key={name}>{name}</option>)}
                      </select>
                    </Field>
                    <label className={`${buttonClass} cursor-pointer bg-teal-800 text-white hover:bg-teal-900`}>
                      {galleryLoading ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Upload aria-hidden="true" className="size-4" />}
                      {galleryLoading ? "Uploading…" : "Upload photo"}
                      <input className="sr-only" type="file" accept="image/*" disabled={galleryLoading} onChange={(event) => void handleGalleryUpload(event)} />
                    </label>
                  </div>

                  <div className="mt-6">
                    {gallery.length === 0 ? (
                      <EmptyState>No gallery photos have been added to this project.</EmptyState>
                    ) : (
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {gallery.map((item) => (
                          <article key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                            <Image src={item.image_url} alt={item.caption || "Project activity"} width={720} height={384} sizes="(max-width: 768px) 100vw, 720px" className="h-48 w-full bg-slate-100 object-cover" />
                            <div className="flex items-start justify-between gap-3 p-4">
                              <div className="min-w-0">
                                <p className="line-clamp-2 text-sm font-semibold text-slate-900">{item.caption || "Activity photo"}</p>
                                <p className="mt-1 text-xs text-slate-500">{item.dzongkhag}</p>
                              </div>
                              <button type="button" aria-label={`Delete photo: ${item.caption || "activity photo"}`} onClick={() => void deleteGalleryItem(item)} className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700">
                                <Trash2 aria-hidden="true" className="size-4" />
                              </button>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                  <SectionHeading eyebrow="Project documents" title="Quarterly reports" description="Upload a PDF and label the reporting period for project stakeholders." />
                  <div className="grid gap-4 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
                    <Field label="Report title">
                      <input className={inputClass} value={reportTitle} onChange={(event) => setReportTitle(event.target.value)} placeholder="Quarterly progress report" />
                    </Field>
                    <Field label="Quarter label">
                      <input className={inputClass} value={quarterLabel} onChange={(event) => setQuarterLabel(event.target.value)} placeholder="e.g. Q1 2026" />
                    </Field>
                    <label className={`${buttonClass} cursor-pointer bg-teal-800 text-white hover:bg-teal-900`}>
                      {reportLoading ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Upload aria-hidden="true" className="size-4" />}
                      {reportLoading ? "Uploading…" : "Upload PDF"}
                      <input className="sr-only" type="file" accept="application/pdf,.pdf" disabled={reportLoading} onChange={(event) => void handleReportUpload(event)} />
                    </label>
                  </div>

                  <div className="mt-6">
                    {reports.length === 0 ? (
                      <EmptyState>No quarterly reports have been added to this project.</EmptyState>
                    ) : (
                      <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200">
                        {reports.map((item) => (
                          <li key={item.id} className="flex items-center gap-3 p-4 sm:px-5">
                            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-700">
                              <FileText aria-hidden="true" className="size-5" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <a href={item.file_url} target="_blank" rel="noreferrer" className="inline-flex max-w-full items-center gap-1 truncate text-sm font-semibold text-slate-900 hover:text-teal-800">
                                {item.title || "Quarterly report"}
                                <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0" />
                              </a>
                              <p className="mt-1 text-xs text-slate-500">{item.quarter_label} · {item.file_size}</p>
                            </div>
                            <button type="button" aria-label={`Delete report: ${item.title}`} onClick={() => void deleteReport(item)} className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700">
                              <Trash2 aria-hidden="true" className="size-4" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </section>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
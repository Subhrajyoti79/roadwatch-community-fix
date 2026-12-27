import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Copy, ImagePlus, Loader2, LocateFixed, Send, X } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORIES, isCategoryId, type Complaint } from "@/lib/complaints";
import { compressImage } from "@/lib/image";
import { submitComplaint } from "@/lib/store";

export const Route = createFileRoute("/report")({
  head: () => ({
    meta: [
      { title: "Report an Issue — RoadWatch" },
      {
        name: "description",
        content:
          "Report a pothole, garbage pile, broken streetlight or other civic problem and get a Report ID to track it.",
      },
      { property: "og:title", content: "Report an Issue — RoadWatch" },
      {
        property: "og:description",
        content: "Submit a civic complaint with a photo and location in under a minute.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReportPage,
});

const reportSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(80, "Name must be under 80 characters."),
  category: z.string().refine(isCategoryId, "Please choose a category."),
  description: z
    .string()
    .trim()
    .min(10, "Please describe the issue in at least 10 characters.")
    .max(600, "Description must be under 600 characters."),
  location: z
    .string()
    .trim()
    .min(5, "Please enter the location or address.")
    .max(160, "Location must be under 160 characters."),
});

type FieldErrors = Partial<Record<"name" | "category" | "description" | "location" | "photo", string>>;

function ReportPage() {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState<Complaint | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setName("");
    setCategory("");
    setDescription("");
    setLocation("");
    setPhoto(null);
    setCoords(null);
    setErrors({});
    if (fileRef.current) fileRef.current.value = "";
  };

  const onPhoto = async (file: File | undefined) => {
    if (!file) return;
    setProcessing(true);
    try {
      setPhoto(await compressImage(file));
      setErrors((prev) => ({ ...prev, photo: "" }));
    } catch (error) {
      setPhoto(null);
      if (fileRef.current) fileRef.current.value = "";
      setErrors((prev) => ({
        ...prev,
        photo: error instanceof Error ? error.message : "We couldn't read that photo.",
      }));
    } finally {
      setProcessing(false);
    }
  };

  const removePhoto = () => {
    setPhoto(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const pinMyLocation = () => {
    if (!("geolocation" in navigator)) {
      toast.error("Your browser can't share your location. Please type the address instead.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({ lat: position.coords.latitude, lng: position.coords.longitude });
        setLocating(false);
        toast.success("Location pinned. Your report will appear on the map.");
      },
      () => {
        setLocating(false);
        toast.error("We couldn't get your location. Please type the address instead.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = reportSchema.safeParse({ name, category, description, location });
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (
          (field === "name" || field === "category" || field === "description" || field === "location") &&
          !next[field]
        ) {
          next[field] = issue.message;
        }
      }
      setErrors(next);
      toast.error("Please fix the highlighted fields.");
      return;
    }
    if (!isCategoryId(parsed.data.category)) return;

    const complaint = submitComplaint({
      name: parsed.data.name,
      category: parsed.data.category,
      description: parsed.data.description,
      location: parsed.data.location,
      photo,
      lat: coords?.lat ?? null,
      lng: coords?.lng ?? null,
    });
    if (!complaint) {
      toast.error(
        "Your browser's storage is full or blocked, so the report couldn't be saved. Try removing the photo.",
      );
      return;
    }
    setSubmitted(complaint);
    reset();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const copyId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      toast.success("Report ID copied.");
    } catch {
      toast.error("Couldn't copy. Please note the ID down.");
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Report an issue"
        title="Tell us what needs fixing"
        description="Describe the problem, add a photo and the location. You'll get a unique Report ID to track progress."
      />

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {submitted ? (
          <section
            role="status"
            className="fade-up rounded-3xl border border-success/30 bg-card p-6 text-center shadow-card sm:p-10"
          >
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-success/15 text-success">
              <CheckCircle2 className="size-8" aria-hidden />
            </span>
            <h2 className="mt-4 text-2xl font-extrabold">Report submitted successfully</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Thank you, {submitted.name}. Save this Report ID to track your complaint.
            </p>
            <div className="mx-auto mt-6 flex w-fit items-center gap-3 rounded-2xl border border-dashed border-brand bg-brand/10 px-5 py-3">
              <div className="text-left">
                <p className="text-xs font-medium text-muted-foreground">Your Report ID</p>
                <p
                  data-testid="report-id"
                  className="font-display text-2xl font-extrabold tracking-wider"
                >
                  {submitted.id}
                </p>
              </div>
              <Button
                variant="outline"
                size="icon"
                aria-label="Copy Report ID"
                onClick={() => copyId(submitted.id)}
              >
                <Copy aria-hidden />
              </Button>
            </div>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button asChild variant="brand">
                <Link to="/track" search={{ id: submitted.id }}>
                  Track this report
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/explore">See it in Explore</Link>
              </Button>
              <Button variant="ghost" onClick={() => setSubmitted(null)}>
                Report another issue
              </Button>
            </div>
          </section>
        ) : (
          <form
            onSubmit={onSubmit}
            noValidate
            className="space-y-6 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-8"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Your name</Label>
                <Input
                  id="name"
                  value={name}
                  maxLength={80}
                  autoComplete="name"
                  placeholder="e.g. Ananya Mishra"
                  aria-invalid={Boolean(errors.name)}
                  onChange={(e) => setName(e.target.value)}
                />
                {errors.name ? <p className="text-xs text-destructive">{errors.name}</p> : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Issue category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger id="category" className="w-full" aria-invalid={Boolean(errors.category)}>
                    <SelectValue placeholder="Choose a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.category ? (
                  <p className="text-xs text-destructive">{errors.category}</p>
                ) : null}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                rows={4}
                value={description}
                maxLength={600}
                placeholder="What is the problem, and how is it affecting people?"
                aria-invalid={Boolean(errors.description)}
                onChange={(e) => setDescription(e.target.value)}
              />
              <div className="flex justify-between text-xs">
                <span className="text-destructive">{errors.description}</span>
                <span className="text-muted-foreground">{description.length}/600</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Location / address</Label>
              <Input
                id="location"
                value={location}
                maxLength={160}
                placeholder="Street, landmark, area"
                aria-invalid={Boolean(errors.location)}
                onChange={(e) => setLocation(e.target.value)}
              />
              {errors.location ? (
                <p className="text-xs text-destructive">{errors.location}</p>
              ) : null}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={pinMyLocation}
                  disabled={locating}
                >
                  {locating ? <Loader2 className="animate-spin" aria-hidden /> : <LocateFixed aria-hidden />}
                  {coords ? "Update pin from my location" : "Pin my current location (optional)"}
                </Button>
                {coords ? (
                  <span className="inline-flex items-center gap-1 text-xs text-success">
                    <CheckCircle2 className="size-3.5" aria-hidden /> Pinned for the map
                    <button
                      type="button"
                      className="ml-1 underline underline-offset-2"
                      onClick={() => setCoords(null)}
                    >
                      Remove
                    </button>
                  </span>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    Pinned reports also show on the Explore map.
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="photo">Photograph (optional)</Label>
              <input
                ref={fileRef}
                id="photo"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => void onPhoto(e.target.files?.[0])}
              />
              {photo ? (
                <div className="relative overflow-hidden rounded-2xl border border-border">
                  <img src={photo} alt="Preview of your photo" className="max-h-80 w-full object-cover" />
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="absolute right-3 top-3"
                    onClick={removePhoto}
                  >
                    <X aria-hidden /> Remove photo
                  </Button>
                </div>
              ) : (
                <label
                  htmlFor="photo"
                  className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-input bg-secondary/50 px-4 py-8 text-center transition-colors hover:border-brand hover:bg-brand/5"
                >
                  {processing ? (
                    <Loader2 className="size-7 animate-spin text-muted-foreground" aria-hidden />
                  ) : (
                    <ImagePlus className="size-7 text-muted-foreground" aria-hidden />
                  )}
                  <span className="text-sm font-medium">
                    {processing ? "Preparing photo…" : "Click to upload a photo"}
                  </span>
                  <span className="text-xs text-muted-foreground">JPG, PNG or WebP, up to 10 MB</span>
                </label>
              )}
              {errors.photo ? <p className="text-xs text-destructive">{errors.photo}</p> : null}
            </div>

            <Button
              type="submit"
              variant="brand"
              size="lg"
              className="h-12 w-full text-base"
              disabled={processing}
            >
              <Send aria-hidden /> Submit Report
            </Button>
          </form>
        )}
      </div>
    </>
  );
}

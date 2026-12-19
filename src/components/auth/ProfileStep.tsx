import { AlertTriangle, Image as ImageIcon, Plus, UserRound } from "lucide-react";
import { useRef, useState } from "react";
import { setDemo } from "@/lib/demo-store";
import { apiRequest, ApiError, useAuth, type AuthUser } from "@/lib/auth";
import { usernameSuggestions } from "@/lib/rules";
import { cn } from "@/lib/utils";
import { FieldError, PrimaryButton, ProfileCard } from "./parts";

const field = "h-12 w-full rounded-lg border border-line bg-white px-3.5 text-base text-ink outline-hidden placeholder:text-subtle focus:border-ink";
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const cleanName = (value: string) => value.replace(/[^\p{L}\p{M} .'-]/gu, "").replace(/\s{2,}/g, " ");

export function ProfileStep({ onDone }: { onDone: () => void | Promise<void> }) {
  const { user, setUser } = useAuth();
  const [first, setFirst] = useState(cleanName(user?.firstName || ""));
  const [last, setLast] = useState(cleanName(user?.lastName || ""));
  const [username, setUsername] = useState(user?.username || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [photo, setPhoto] = useState<string | null>(user?.avatarUrl || null);
  const [source, setSource] = useState<string | null>(null);
  const [taken, setTaken] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [error, setError] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploadFailed, setUploadFailed] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("Check your connection and try again.");
  const fileRef = useRef<HTMLInputElement>(null);

  const pick = (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) {
      setPhotoError("This file is too large. Please use a PNG or JPG under 5MB.");
      return;
    }
    if (!["image/png", "image/jpeg"].includes(file.type)) {
      setPhotoError("This file format is not supported. Please use a PNG or JPG image.");
      return;
    }
    setPhotoError("");
    setError("");
    setSource(URL.createObjectURL(file));
  };

  const save = async () => {
    setAttempted(true);
    if (!first.trim() || !last.trim() || !username.trim()) return;
    if (!photo && !user?.profileComplete) {
      setPhotoError("A profile photo is required.");
      return;
    }
    setBusy(true);
    setError("");
    setTaken(false);
    try {
      let updated = (await apiRequest<{ user: AuthUser }>("/profile", {
        method: "PATCH",
        body: JSON.stringify({ firstName: first.trim(), lastName: last.trim(), username, phone }),
      })).user;
      if (photo?.startsWith("data:")) {
        const blob = await (await fetch(photo)).blob();
        const form = new FormData();
        form.append("avatar", blob, "profile.jpg");
        try {
          updated = (await apiRequest<{ user: AuthUser }>("/profile/avatar", { method: "POST", body: form })).user;
        } catch (uploadError) {
          setUploadMessage(uploadError instanceof Error ? uploadError.message : "Check your connection and try again.");
          setUploadFailed(true);
          return;
        }
      }
      setUser(updated);
      setDemo({ profile: { first: updated.firstName, last: updated.lastName, username: updated.username, photo: updated.avatarUrl || null } });
      await onDone();
    } catch (saveError) {
      if (saveError instanceof ApiError && saveError.code === "USERNAME_IN_USE") {
        setTaken(true);
        setError("");
      } else {
        setError(saveError instanceof Error ? saveError.message : "Could not save your profile. Try again.");
      }
    } finally {
      setBusy(false);
    }
  };

  if (source) {
    return <CropPhoto src={source} onCancel={() => { URL.revokeObjectURL(source); setSource(null); }} onSave={(dataUrl) => { URL.revokeObjectURL(source); setPhoto(dataUrl); setPhotoError(""); setSource(null); }} />;
  }

  const ready = first.trim() !== "" && last.trim() !== "" && username.trim() !== "";
  return (
    <ProfileCard>
      <form onSubmit={(e) => { e.preventDefault(); void save(); }}>
        <h2 className="text-center text-[28px] leading-tight font-semibold text-text">Complete your profile</h2>
        <p className="mt-4 text-center text-sm text-subtle">This is how fans will see you.</p>

        <input ref={fileRef} type="file" accept="image/png,image/jpeg" className="sr-only" aria-label="Profile photo" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
        <div className="mt-5 flex flex-col items-center">
          {photo ? (
            <>
              <img src={photo} alt="Your profile" className={cn("size-[88px] rounded-full border-2 object-cover", photoError ? "border-danger" : "border-transparent")} />
              <button type="button" onClick={() => fileRef.current?.click()} className="mt-2 text-sm text-subtle underline underline-offset-2 hover:text-ink">Replace Photo</button>
            </>
          ) : (
            <button type="button" onClick={() => fileRef.current?.click()} aria-label="Add a profile photo" className={cn("relative flex size-[88px] items-center justify-center rounded-full border-2 bg-lofi-block text-lofi-text", (photoError || (attempted && !user?.profileComplete)) ? "border-danger" : "border-transparent")}>
              <UserRound className="size-9" strokeWidth={1.75} />
              <span className="absolute right-0 bottom-0 flex size-5 items-center justify-center rounded-full bg-text text-white"><Plus className="size-3" strokeWidth={3} /></span>
            </button>
          )}
          {photoError && <FieldError className="mt-3">{photoError}</FieldError>}
          {!photoError && attempted && !photo && !user?.profileComplete && <FieldError className="mt-3">A profile photo is required.</FieldError>}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <label className="block text-sm text-text">First Name<input value={first} onChange={(e) => setFirst(cleanName(e.target.value))} placeholder="First name" autoComplete="given-name" maxLength={60} className={cn(field, "mt-2")} /></label>
          <label className="block text-sm text-text">Last Name<input value={last} onChange={(e) => setLast(cleanName(e.target.value))} placeholder="Last name" autoComplete="family-name" maxLength={60} className={cn(field, "mt-2")} /></label>
        </div>
        <label className="mt-6 block text-sm text-text">Username
          <input value={username} onChange={(e) => { setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, "")); setTaken(false); setError(""); }} placeholder="Choose a username" autoComplete="username" maxLength={30} aria-invalid={taken} className={cn(field, "mt-2", taken && "border-danger focus:border-danger")} />
        </label>
        {taken && <>
          <FieldError className="mt-2">This username is already taken.</FieldError>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-subtle">Try:{usernameSuggestions(username, first, last).map((suggestion) => <button key={suggestion} type="button" onClick={() => { setUsername(suggestion); setTaken(false); }} className="rounded-full bg-mist px-2.5 py-1 text-xs text-ink hover:bg-sand">{suggestion}</button>)}</div>
        </>}
        <label className="mt-5 block text-sm text-text">Phone number (optional)<input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 00000 00000" autoComplete="tel" className={cn(field, "mt-2")} /></label>
        {error && <FieldError className="mt-4">{error}</FieldError>}
        <p className="mt-6 text-center text-xs text-subtle">creators.app/{username || "username"}</p>
        <PrimaryButton type="submit" disabled={!ready || busy} tone={photo ? "brand" : "ink"} className="mt-5 text-[15px] font-medium">{busy ? "Saving profile…" : "Continue"}</PrimaryButton>
      </form>

      {uploadFailed && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/30 p-4 backdrop-blur-sm">
        <div role="alertdialog" aria-modal="true" aria-labelledby="upload-failed-title" className="w-full max-w-[360px] rounded-2xl bg-white p-5 shadow-modal">
          <h2 id="upload-failed-title" className="text-center text-lg font-semibold text-ink">Upload failed</h2>
          <p className="mt-2 text-center text-sm text-subtle">{uploadMessage}</p>
          <div className="mt-4 flex h-[210px] flex-col items-center justify-center rounded-xl bg-mist text-subtle"><span className="flex size-10 items-center justify-center rounded-full bg-white"><AlertTriangle className="size-5" /></span><span className="mt-3 text-xs">Upload failed</span></div>
          <div className="mt-4 grid grid-cols-[1fr_1.4fr] gap-3"><button type="button" onClick={() => setUploadFailed(false)} className="h-11 rounded-lg text-sm font-medium text-subtle hover:bg-mist">Cancel</button><PrimaryButton disabled={busy} onClick={() => { setUploadFailed(false); void save(); }} className="h-11 text-sm">{busy ? "Trying again…" : "Try Again"}</PrimaryButton></div>
        </div>
      </div>}
    </ProfileCard>
  );
}

function CropPhoto({ src, onCancel, onSave }: { src: string; onCancel: () => void; onSave: (dataUrl: string) => void }) {
  const [zoom, setZoom] = useState(1.2);
  const imgRef = useRef<HTMLImageElement>(null);
  const save = () => {
    const img = imgRef.current;
    if (!img || !img.naturalWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = 300; canvas.height = 300;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const side = (Math.min(img.naturalWidth, img.naturalHeight) / zoom) * 0.74;
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 300, 300);
    onSave(canvas.toDataURL("image/jpeg", 0.9));
  };
  return <ProfileCard className="sm:p-8">
    <h2 className="text-center text-[22px] font-semibold text-text">Crop your photo</h2>
    <p className="mt-4 text-center text-sm text-subtle">For best results, use a PNG or JPG image at least 300 × 300px.</p>
    <div className="relative mt-4 aspect-square overflow-hidden rounded-xl bg-ink"><img ref={imgRef} src={src} alt="Preview of your profile photo" className="size-full object-cover" style={{ transform: `scale(${zoom})` }} /><div className="pointer-events-none absolute inset-[13%] rounded-full border-2 border-white shadow-[0_0_0_999px_oklch(0.208_0.012_293/0.35)]" /></div>
    <div className="mt-5 flex items-center gap-3 text-text"><ImageIcon className="size-3.5 shrink-0" strokeWidth={1.5} /><input type="range" aria-label="Zoom" min={1} max={3} step={0.01} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="h-1 w-full accent-faint" /><ImageIcon className="size-5 shrink-0" strokeWidth={1.5} /></div>
    <div className="mt-5 grid grid-cols-[2fr_3fr] gap-3"><button type="button" onClick={onCancel} className="h-12 rounded-lg text-[15px] font-medium text-text hover:bg-mist">Cancel</button><PrimaryButton onClick={save} className="text-[15px] font-medium">Save Photo</PrimaryButton></div>
  </ProfileCard>;
}

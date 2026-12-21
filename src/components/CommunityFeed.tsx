import { useState, type FormEvent } from "react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart, MessageCircle, ImagePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/integrations/api/client";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useI18n } from "@/lib/i18n";
import { uploadListingImage } from "@/lib/uploadImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { UserAvatar } from "@/components/UserAvatar";
import { Link } from "@tanstack/react-router";

type Page<T> = { data: T[]; current_page: number; last_page: number };
type Profile = { display_name?: string | null; avatar_url?: string | null };
type Author = { profile_by_id?: Profile | null };
type Post = {
  id: string; user_id: string; title: string | null; body: string; image_url: string | null; images?: string[] | null;
  created_at: string; likes_count: number; comments_count: number; liked_by_me: boolean;
  user_by_user_id?: Author | null; listing_by_listing_id?: { title: string } | null;
};
type Comment = { id: string; body: string; author?: Author | null };
type Listing = { id: string; title: string };

export function CommunityFeed() {
  const { user } = useCurrentUser();
  const { locale } = useI18n();
  const ar = locale === "ar";
  const qc = useQueryClient();
  const key = ["community-feed", user?.id ?? "guest"];
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [listing, setListing] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [fileKey, setFileKey] = useState(0);
  const feed = useInfiniteQuery({
    queryKey: key, initialPageParam: 1,
    queryFn: async ({ pageParam }) => (await api.get<{ data: Page<Post> }>(`/community/posts?page=${pageParam}&per_page=20`)).data,
    getNextPageParam: (p) => p.current_page < p.last_page ? p.current_page + 1 : undefined,
  });
  const places = useQuery({
    queryKey: ["community-places"], enabled: !!user,
    queryFn: async () => {
      const first = await api.get<{ data: Listing[]; meta: { last_page: number } }>("/listings?status=active&per_page=100");
      const all = [...first.data];
      for (let page = 2; page <= first.meta.last_page; page++) {
        all.push(...(await api.get<{ data: Listing[] }>(`/listings?status=active&per_page=100&page=${page}`)).data);
      }
      return all;
    },
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["community-feed"] });
  const publish = useMutation({
    mutationFn: async () => {
      const images = await Promise.all(files.map((file) => uploadListingImage(file)));
      await api.post("/community/posts", { title: title.trim(), body: body.trim(), listing_id: listing || null, image_url: images[0] ?? null, images });
    },
    onSuccess: () => {
      setTitle(""); setBody(""); setListing(""); setFiles([]); setFileKey((n) => n + 1);
      void refresh(); toast.success(ar ? "تم نشر تجربتك" : "Experience published");
    },
    onError: (e) => toast.error(e.message),
  });
  return <section className="space-y-5">
    {user ? <form className="space-y-3 rounded-2xl border border-border bg-card p-5" onSubmit={(e) => { e.preventDefault(); publish.mutate(); }}>
      <h2 className="text-lg font-bold">{ar ? "شارك تجربتك" : "Share your experience"}</h2>
      <Input required maxLength={255} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={ar ? "عنوان التجربة" : "Experience title"} />
      <select className="h-10 w-full rounded-md border border-input bg-background px-3" value={listing} onChange={(e) => setListing(e.target.value)}>
        <option value="">{ar ? "اختر المكان (اختياري)" : "Select a place (optional)"}</option>
        {places.data?.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
      </select>
      {places.isError && <p className="text-sm text-destructive">{ar ? "تعذر تحميل الأماكن" : "Could not load places"}</p>}
      <Textarea required maxLength={10000} rows={4} value={body} onChange={(e) => setBody(e.target.value)} placeholder={ar ? "احكِ لنا عن زيارتك" : "Tell us about your visit"} />
      <label className="flex items-center gap-2 text-sm"><ImagePlus className="h-4 w-4" />{ar ? "أضف صورة من زيارتك" : "Add a photo from your visit"}</label>
      <Input key={fileKey} type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => {
        const selected = Array.from(e.target.files ?? []);
        if (selected.length > 8) { toast.error(ar ? "الحد الأقصى ٨ صور" : "Select up to 8 photos"); e.target.value = ""; setFiles([]); }
        else setFiles(selected);
      }} />
      <Button type="submit" disabled={publish.isPending || !title.trim() || !body.trim()}>{ar ? "نشر التجربة" : "Publish experience"}</Button>
    </form> : <Link to="/auth" className="inline-block rounded-xl bg-primary px-4 py-2 text-primary-foreground">{ar ? "سجل الدخول للمشاركة" : "Sign in to share"}</Link>}
    {feed.isLoading && <p>{ar ? "جارٍ التحميل" : "Loading"}</p>}
    {feed.isError && <p className="text-destructive">{feed.error.message}</p>}
    {feed.data?.pages[0]?.data.length === 0 && <p>{ar ? "لا توجد تجارب بعد" : "No experiences yet"}</p>}
    {feed.data?.pages.flatMap((p) => p.data).map((post) => <ExperienceCard key={post.id} post={post} userId={user?.id} ar={ar} refresh={refresh} />)}
    {feed.hasNextPage && <Button variant="outline" disabled={feed.isFetchingNextPage} onClick={() => void feed.fetchNextPage()}>{ar ? "المزيد" : "Load more"}</Button>}
  </section>;
}

function ExperienceCard({ post, userId, ar, refresh }: { post: Post; userId?: string; ar: boolean; refresh: () => Promise<unknown> }) {
  const [open, setOpen] = useState(false);
  const [comment, setComment] = useState("");
  const qc = useQueryClient();
  const commentsKey = ["community-comments", post.id];
  const comments = useInfiniteQuery({
    queryKey: commentsKey, enabled: open, initialPageParam: 1,
    queryFn: async ({ pageParam }) => (await api.get<{ data: Page<Comment> }>(`/community/posts/${post.id}/comments?page=${pageParam}`)).data,
    getNextPageParam: (p) => p.current_page < p.last_page ? p.current_page + 1 : undefined,
  });
  const action = useMutation({
    mutationFn: async (kind: "like" | "comment" | "delete") => {
      const path = `/community/posts/${post.id}`;
      if (kind === "like") return post.liked_by_me ? api.delete(path + "/like") : api.put(path + "/like");
      if (kind === "delete") return api.delete(path);
      return api.post(path + "/comments", { body: comment.trim() });
    },
    onSuccess: (_, kind) => {
      if (kind === "comment") { setComment(""); void qc.invalidateQueries({ queryKey: commentsKey }); }
      void refresh();
    },
    onError: (e) => toast.error(e.message),
  });
  function submit(e: FormEvent) { e.preventDefault(); if (comment.trim()) action.mutate("comment"); }
  const profile = post.user_by_user_id?.profile_by_id;
  return <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
    {(post.images?.length ? post.images : post.image_url ? [post.image_url] : []).map((url, index) =>
      <a key={url + index} href={url} target="_blank" rel="noreferrer"><img src={url} alt={post.title ?? ""} loading="lazy" className="max-h-[480px] w-full object-contain bg-muted" /></a>
    )}
    <div className="space-y-3 p-5">
      <div className="flex items-center gap-2"><UserAvatar name={profile?.display_name ?? "Member"} src={profile?.avatar_url} size="md" />
        <div><p className="font-bold">{profile?.display_name ?? (ar ? "عضو" : "Member")}</p>
          <p className="text-xs text-muted-foreground">{new Date(post.created_at).toLocaleDateString(ar ? "ar-EG" : "en-GB")}</p></div>
      </div>
      <h3 className="text-lg font-bold">{post.title}</h3>
      {post.listing_by_listing_id && <p className="text-sm text-primary">{post.listing_by_listing_id.title}</p>}
      <p className="whitespace-pre-line text-sm">{post.body}</p>
      <div className="flex flex-wrap gap-2">
        <Button variant={post.liked_by_me ? "secondary" : "outline"} disabled={!userId || action.isPending} onClick={() => action.mutate("like")}><Heart className="me-1 h-4 w-4" />{post.likes_count}</Button>
        <Button variant="outline" onClick={() => setOpen(!open)}><MessageCircle className="me-1 h-4 w-4" />{post.comments_count}</Button>
        {userId === post.user_id && <Button variant="ghost" disabled={action.isPending} onClick={() => { if (window.confirm(ar ? "حذف التجربة؟" : "Delete this experience?")) action.mutate("delete"); }}><Trash2 className="h-4 w-4" /></Button>}
      </div>
      {open && <div className="space-y-2 border-t border-border pt-3">
        {comments.isLoading && <p>{ar ? "جارٍ التحميل" : "Loading"}</p>}
        {comments.isError && <p className="text-destructive">{comments.error.message}</p>}
        {comments.data?.pages.flatMap((p) => p.data).map((c) => <div key={c.id} className="rounded-lg bg-muted p-3 text-sm"><b>{c.author?.profile_by_id?.display_name ?? (ar ? "عضو" : "Member")}</b><p className="whitespace-pre-line">{c.body}</p></div>)}
        {comments.hasNextPage && <Button variant="outline" onClick={() => void comments.fetchNextPage()}>{ar ? "مزيد من التعليقات" : "More comments"}</Button>}
        {userId && <form onSubmit={submit} className="flex gap-2"><Input required maxLength={2000} value={comment} onChange={(e) => setComment(e.target.value)} placeholder={ar ? "اكتب رأيك" : "Share your opinion"} /><Button disabled={action.isPending || !comment.trim()}>{ar ? "إرسال" : "Send"}</Button></form>}
      </div>}
    </div>
  </article>;
}

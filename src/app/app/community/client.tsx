"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { createCommunityPost, deleteCommunityPost } from "@/lib/actions";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/feedback";
import { ChipFilter } from "@/components/ui/filters";
import { Input, Select, Textarea } from "@/components/ui/form";
import { IconInfo, IconNotePencil, IconTrash, IconUsersThree } from "@/components/ui/icons";
import { PageShell } from "@/components/ui/page-shell";

type Post = {
  id: string;
  title: string;
  content: string;
  category: string;
  userId: string;
  createdAt: Date;
  user: {
    name: string | null;
    email: string | null;
  } | null;
};

export default function CommunityClient({
  initialPosts,
  currentUserId,
  university,
  major,
}: {
  initialPosts: Post[];
  currentUserId: string;
  university?: string | null;
  major?: string | null;
}) {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Diskusi Umum");
  const [filter, setFilter] = useState("Semua");
  const [composing, setComposing] = useState(false);

  const categories = ["Diskusi Umum", "Tanya PR", "Cari Teman Belajar", "Info Kampus", "Berbagi Catatan"];

  const filteredPosts = filter === "Semua" ? posts : posts.filter((p) => p.category === filter);

  const handleCreate = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error("Judul dan isi postingan tidak boleh kosong.");
      return;
    }

    setIsCreating(true);
    const tempId = `temp-${Date.now()}`;
    const newPost: Post = {
      id: tempId,
      title: title.trim(),
      content: content.trim(),
      category,
      userId: currentUserId,
      createdAt: new Date(),
      user: { name: "Kamu", email: "" },
    };

    setPosts([newPost, ...posts]);
    setTitle("");
    setContent("");

    try {
      const saved = await createCommunityPost(newPost.title, newPost.content, newPost.category);
      setPosts((curr) => curr.map((p) => (p.id === tempId ? { ...p, id: saved.id } : p)));
      toast.success("Postingan berhasil diterbitkan!");
    } catch (e: any) {
      setPosts((curr) => curr.filter((p) => p.id !== tempId));
      toast.error(e.message || "Gagal membuat postingan.");
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    const previous = [...posts];
    setPosts((curr) => curr.filter((p) => p.id !== id));

    try {
      await deleteCommunityPost(id);
      toast.success("Postingan berhasil dihapus.");
    } catch (e: any) {
      setPosts(previous);
      toast.error(e.message || "Gagal menghapus postingan.");
    }
  };

  const submitPost = () => {
    if (title.trim() && content.trim()) setComposing(false);
    handleCreate();
  };
  const initialsOf = (name?: string | null) =>
    (name || "Mahasiswa").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

  return (
    <PageShell
      title="Komunitas Kampus"
      desc={university ? `${university}${major ? " · " + major : ""} · diskusi sesama mahasiswa.` : "Diskusi sesama mahasiswa."}
    >
      <div className="grid gap-x-8 gap-y-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="order-3 flex flex-col gap-4 lg:order-none lg:col-start-1 lg:row-span-3 lg:row-start-1">
          <Button className="hidden self-start lg:inline-flex" onClick={() => setComposing(true)}>Diskusi Baru</Button>
          <AnimatePresence initial={false}>
            {filteredPosts.map((post, i) => (
              <motion.article
                key={post.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: 40 }}
                transition={{ delay: Math.min(i, 8) * 0.04 }}
                className="flex flex-col gap-2 rounded-md border border-line bg-surface p-4"
              >
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mint text-xs font-bold text-navy">
                    {initialsOf(post.user?.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="t-title truncate">{post.user?.name || "Mahasiswa"}</p>
                    <p className="t-label text-text-secondary">
                      {new Date(post.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                      {" · "}
                      {post.category === "Berbagi Catatan" && <IconNotePencil size={12} className="mr-1 inline align-[-2px]" />}
                      {post.category}
                    </p>
                  </div>
                  {post.userId === currentUserId && (
                    <button type="button" aria-label="Hapus postingan" onClick={() => handleDelete(post.id)} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-surface-hover">
                      <IconTrash size={20} />
                    </button>
                  )}
                </div>
                <h3 className="t-title">{post.title}</h3>
                <p className="t-body line-clamp-3 whitespace-pre-wrap text-text-secondary">{post.content}</p>
              </motion.article>
            ))}
          </AnimatePresence>
          {filteredPosts.length === 0 && (
            <EmptyState
              icon={<IconUsersThree />}
              title={filter === "Semua" ? "Belum ada diskusi." : `Belum ada diskusi di ${filter}.`}
              description="Bagikan info kampus pertama untuk teman-temanmu."
              action={<Button variant="secondary" onClick={() => setComposing(true)}>Diskusi Baru</Button>}
            />
          )}
        </div>

        <div className="order-1 flex gap-2.5 self-start rounded-sm border border-line p-3 lg:order-none lg:col-start-2 lg:row-start-1">
          <IconInfo size={20} className="shrink-0" />
          <p className="t-label text-text-secondary">Jaga sopan santun. Dilarang menyebarkan materi bajakan atau ujaran kebencian.</p>
        </div>
        <Button className="order-2 w-full lg:hidden" onClick={() => setComposing(true)}>Diskusi Baru</Button>
        <ChipFilter
          label="Kategori"
          className="order-2 flex-wrap overflow-visible lg:order-none lg:col-start-2 lg:row-start-2"
          value={filter}
          onChange={setFilter}
          options={[{ value: "Semua", label: "Semua Topik" }, ...categories.map((c) => ({ value: c, label: c }))]}
        />
      </div>

      <Modal open={composing} onClose={() => setComposing(false)} title="Diskusi Baru">
        <div className="space-y-3">
          <Input label="Judul" placeholder="Contoh: Cari teman belajar Statistika" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
          <Select label="Kategori" value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
          <Textarea label="Isi" placeholder="Tulis pertanyaan atau ajakanmu" value={content} onChange={(e) => setContent(e.target.value)} />
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setComposing(false)}>Batal</Button>
          <Button onClick={submitPost} disabled={isCreating || !title.trim() || !content.trim()}>
            {isCreating ? "Menerbitkan..." : "Terbitkan Diskusi"}
          </Button>
        </div>
      </Modal>
    </PageShell>
  );
}

"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";

const RichTextEditor = dynamic(() => import("@/components/RichTextEditor"), { ssr: false });

export default function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    const fetchPost = async () => {
      const res = await fetch(`/api/posts/${id}`);
      if (!res.ok) { setError("Post not found"); setFetchLoading(false); return; }
      const data = await res.json();
      setTitle(data.post.title);
      setBody(data.post.body);
      setImageUrl(data.post.image_url || "");
      setFetchLoading(false);
    };
    fetchPost();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      setError("Title and body are required.");
      return;
    }
    setLoading(true);
    setError("");

    const res = await fetch(`/api/posts/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body, image_url: imageUrl }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to update post");
      setLoading(false);
      return;
    }

    router.push(`/blog/${id}`);
    router.refresh();
  };

  if (fetchLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "120px 0" }}>
        <div className="spinner" style={{ width: 32, height: 32 }} />
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", padding: "48px 0" }}>
      <div className="container" style={{ maxWidth: 800 }}>
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 32, marginBottom: 8 }}>Edit post</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 15 }}>
            Note: Editing does not regenerate the AI summary to save API calls.
          </p>
        </div>

        {error && <div className="alert alert-error" style={{ marginBottom: 24 }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div>
            <label style={{ display: "block", fontSize: 14, color: "var(--text-secondary)", marginBottom: 8 }}>Title *</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              style={{ fontSize: 18 }}
              required
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: 14, color: "var(--text-secondary)", marginBottom: 8 }}>Featured Image URL</label>
            <input
              type="url"
              value={imageUrl}
              onChange={e => setImageUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: 14, color: "var(--text-secondary)", marginBottom: 8 }}>Content *</label>
            <RichTextEditor value={body} onChange={setBody} />
          </div>

          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <button type="button" className="btn btn-secondary" onClick={() => router.back()} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ minWidth: 140, justifyContent: "center" }}>
              {loading ? <><div className="spinner" /> Saving...</> : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

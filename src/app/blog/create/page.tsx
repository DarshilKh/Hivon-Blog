"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";

const RichTextEditor = dynamic(() => import("@/components/RichTextEditor"), { ssr: false });

export default function CreatePostPage() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      setError("Title and body content are required.");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, body, image_url: imageUrl }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to create post");
        return;
      }

      router.push(`/blog/${data.post.id}`);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", padding: "48px 0" }}>
      <div className="container" style={{ maxWidth: 800 }}>
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 32, marginBottom: 8 }}>Write a new post</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 15 }}>
            An AI summary will be automatically generated when you publish.
          </p>
        </div>

        {error && <div className="alert alert-error" style={{ marginBottom: 24 }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {/* Title */}
          <div>
            <label style={{ display: "block", fontSize: 14, color: "var(--text-secondary)", marginBottom: 8 }}>
              Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Your post title..."
              style={{ fontSize: 18 }}
              required
            />
          </div>

          {/* Featured Image URL */}
          <div>
            <label style={{ display: "block", fontSize: 14, color: "var(--text-secondary)", marginBottom: 8 }}>
              Featured Image URL
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={e => setImageUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
            />
            {imageUrl && (
              <div style={{
                marginTop: 10,
                borderRadius: "var(--radius)",
                overflow: "hidden",
                maxHeight: 240,
                border: "1px solid var(--border)",
              }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageUrl}
                  alt="Preview"
                  style={{ width: "100%", height: 240, objectFit: "cover" }}
                  onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none" }}
                />
              </div>
            )}
          </div>

          {/* Body */}
          <div>
            <label style={{ display: "block", fontSize: 14, color: "var(--text-secondary)", marginBottom: 8 }}>
              Content *
            </label>
            <RichTextEditor
              value={body}
              onChange={setBody}
              placeholder="Write your post content here..."
            />
          </div>

          {/* AI notice */}
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "12px 16px",
            background: "rgba(200,169,110,0.05)",
            border: "1px solid rgba(200,169,110,0.2)",
            borderRadius: "var(--radius)",
            fontSize: 14,
            color: "var(--text-secondary)",
          }}>
            <span style={{ color: "var(--accent)", fontSize: 16 }}>✦</span>
            Gemini AI will automatically generate a ~200 word summary for this post on publish.
          </div>

          {/* Actions */}
          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => router.back()}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ minWidth: 140, justifyContent: "center" }}
            >
              {loading ? (
                <><div className="spinner" /> Publishing...</>
              ) : (
                "Publish Post"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Post, User } from "@/types";

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) return;

      const { data: profile } = await supabase.from("users").select("*").eq("id", authUser.id).single();
      setUser(profile as User);

      if (profile?.role === "author" || profile?.role === "admin") {
        const query = profile.role === "admin"
          ? supabase.from("posts").select("*, author:users(id, name, email, role)").order("created_at", { ascending: false })
          : supabase.from("posts").select("*, author:users(id, name, email, role)").eq("author_id", authUser.id).order("created_at", { ascending: false });

        const { data } = await query;
        setPosts((data || []) as Post[]);
      }

      setLoading(false);
    };

    fetchData();
  }, []);

  const handleDelete = async (postId: string) => {
    if (!confirm("Delete this post?")) return;
    await fetch(`/api/posts/${postId}`, { method: "DELETE" });
    setPosts(prev => prev.filter(p => p.id !== postId));
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "120px 0" }}>
        <div className="spinner" style={{ width: 32, height: 32 }} />
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", padding: "48px 0" }}>
      <div className="container">
        {/* Header */}
        <div style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: 40,
          flexWrap: "wrap",
          gap: 16,
        }}>
          <div>
            <h1 style={{ fontSize: 32, marginBottom: 6 }}>Dashboard</h1>
            {user && (
              <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--text-secondary)", fontSize: 15 }}>
                <span>Welcome, <strong style={{ color: "var(--text-primary)" }}>{user.name}</strong></span>
                <span className={`badge badge-${user.role}`}>{user.role}</span>
              </div>
            )}
          </div>
          {(user?.role === "author" || user?.role === "admin") && (
            <Link href="/blog/create" className="btn btn-primary">
              + New Post
            </Link>
          )}
        </div>

        {/* Role info */}
        {user?.role === "viewer" && (
          <div style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-lg)",
            padding: 32,
            textAlign: "center",
          }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>👁️</div>
            <h2 style={{ fontSize: 20, marginBottom: 8 }}>You&apos;re a Viewer</h2>
            <p style={{ color: "var(--text-secondary)" }}>
              As a viewer you can read all posts and leave comments. Contact an admin to get Author access.
            </p>
            <Link href="/" className="btn btn-primary" style={{ marginTop: 20, display: "inline-flex" }}>
              Browse Posts
            </Link>
          </div>
        )}

        {/* Posts table */}
        {(user?.role === "author" || user?.role === "admin") && (
          <div>
            <h2 style={{ fontSize: 20, marginBottom: 20, color: "var(--text-secondary)" }}>
              {user.role === "admin" ? "All Posts" : "Your Posts"} ({posts.length})
            </h2>

            {posts.length === 0 ? (
              <div style={{
                textAlign: "center",
                padding: "60px 0",
                color: "var(--text-muted)",
                background: "var(--surface)",
                borderRadius: "var(--radius-lg)",
                border: "1px solid var(--border)",
              }}>
                <p style={{ fontSize: 18, marginBottom: 16 }}>You haven&apos;t written any posts yet.</p>
                <Link href="/blog/create" className="btn btn-primary" style={{ display: "inline-flex" }}>
                  Write your first post
                </Link>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {posts.map(post => (
                  <div key={post.id} style={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius)",
                    padding: "16px 20px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 16,
                    flexWrap: "wrap",
                    transition: "border-color 0.2s",
                  }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Link href={`/blog/${post.id}`} style={{
                        fontFamily: "'Playfair Display', serif",
                        fontSize: 17,
                        fontWeight: 600,
                        color: "var(--text-primary)",
                        display: "block",
                        marginBottom: 4,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        transition: "color 0.2s",
                      }}
                        onMouseEnter={e => e.currentTarget.style.color = "var(--accent)"}
                        onMouseLeave={e => e.currentTarget.style.color = "var(--text-primary)"}
                      >
                        {post.title}
                      </Link>
                      <div style={{ fontSize: 13, color: "var(--text-muted)", display: "flex", gap: 12 }}>
                        <span>{new Date(post.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                        {user.role === "admin" && post.author && (
                          <span>by {post.author.name}</span>
                        )}
                        {post.summary && <span style={{ color: "var(--accent)", opacity: 0.8 }}>✦ AI summary</span>}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <Link href={`/blog/${post.id}/edit`} className="btn btn-secondary" style={{ fontSize: 13 }}>
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(post.id)}
                        className="btn btn-danger"
                        style={{ fontSize: 13 }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

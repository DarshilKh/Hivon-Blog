"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { User } from "@/types";

interface AdminComment {
  id: string;
  comment_text: string;
  created_at: string;
  user: { id: string; name: string; email: string };
  post: { id: string; title: string };
}

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "comments">("overview");
  const [stats, setStats] = useState({ posts: 0, comments: 0, users: 0 });
  const supabase = createClient();

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) return;

      const { data: profile } = await supabase.from("users").select("*").eq("id", authUser.id).single();
      if (profile?.role !== "admin") {
        setLoading(false);
        return;
      }
      setUser(profile as User);

      // Fetch stats
      const [postsCount, commentsCount, usersCount] = await Promise.all([
        supabase.from("posts").select("*", { count: "exact", head: true }),
        supabase.from("comments").select("*", { count: "exact", head: true }),
        supabase.from("users").select("*", { count: "exact", head: true }),
      ]);
      setStats({
        posts: postsCount.count || 0,
        comments: commentsCount.count || 0,
        users: usersCount.count || 0,
      });

      // Fetch comments
      const cRes = await fetch("/api/admin/comments");
      const cData = await cRes.json();
      setComments(cData.comments || []);

      setLoading(false);
    };

    fetchData();
  }, []);

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm("Delete this comment?")) return;
    await fetch(`/api/admin/comments?id=${commentId}`, { method: "DELETE" });
    setComments(prev => prev.filter(c => c.id !== commentId));
    setStats(prev => ({ ...prev, comments: prev.comments - 1 }));
  };

  if (loading) {
    return <div style={{ display: "flex", justifyContent: "center", padding: "120px 0" }}><div className="spinner" style={{ width: 32, height: 32 }} /></div>;
  }

  if (!user || user.role !== "admin") {
    return (
      <div style={{ textAlign: "center", padding: "120px 0" }}>
        <h2>Access Denied</h2>
        <p style={{ color: "var(--text-secondary)", marginTop: 8 }}>Admin access required.</p>
        <Link href="/" className="btn btn-primary" style={{ marginTop: 20, display: "inline-flex" }}>← Home</Link>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", padding: "48px 0" }}>
      <div className="container">
        <div style={{ marginBottom: 40 }}>
          <h1 style={{ fontSize: 32, marginBottom: 6 }}>Admin Panel</h1>
          <p style={{ color: "var(--text-secondary)" }}>Platform management and moderation</p>
        </div>

        {/* Stats */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 16,
          marginBottom: 40,
        }}>
          {[
            { label: "Total Posts", value: stats.posts, icon: "📝" },
            { label: "Total Comments", value: stats.comments, icon: "💬" },
            { label: "Total Users", value: stats.users, icon: "👥" },
          ].map(stat => (
            <div key={stat.label} style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-lg)",
              padding: "20px 24px",
            }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{stat.icon}</div>
              <div style={{ fontSize: 32, fontWeight: 700, fontFamily: "'Playfair Display', serif" }}>{stat.value}</div>
              <div style={{ fontSize: 14, color: "var(--text-muted)", marginTop: 4 }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 24, borderBottom: "1px solid var(--border)", paddingBottom: 0 }}>
          {(["overview", "comments"] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                background: "none",
                border: "none",
                borderBottom: activeTab === tab ? "2px solid var(--accent)" : "2px solid transparent",
                color: activeTab === tab ? "var(--text-primary)" : "var(--text-muted)",
                padding: "12px 16px",
                cursor: "pointer",
                fontSize: 15,
                fontFamily: "'DM Sans', sans-serif",
                textTransform: "capitalize",
                transition: "color 0.2s",
                marginBottom: -1,
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview tab */}
        {activeTab === "overview" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", gap: 12 }}>
              <Link href="/blog/create" className="btn btn-primary">+ New Post</Link>
              <Link href="/dashboard" className="btn btn-secondary">Go to Dashboard</Link>
            </div>
            <div style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-lg)",
              padding: 24,
              marginTop: 8,
            }}>
              <h3 style={{ fontSize: 18, marginBottom: 12 }}>Admin Capabilities</h3>
              <ul style={{ color: "var(--text-secondary)", lineHeight: 2, paddingLeft: 20 }}>
                <li>View and edit any post on the platform</li>
                <li>Delete any post or comment</li>
                <li>Monitor all user comments</li>
                <li>Access platform-wide statistics</li>
              </ul>
            </div>
          </div>
        )}

        {/* Comments tab */}
        {activeTab === "comments" && (
          <div>
            <h2 style={{ fontSize: 20, marginBottom: 20, color: "var(--text-secondary)" }}>
              All Comments ({comments.length})
            </h2>
            {comments.length === 0 ? (
              <p style={{ color: "var(--text-muted)" }}>No comments yet.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {comments.map(comment => (
                  <div key={comment.id} style={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius)",
                    padding: "14px 18px",
                  }}>
                    <div style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 12,
                      flexWrap: "wrap",
                    }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 6, display: "flex", gap: 12, flexWrap: "wrap" }}>
                          <span>By <strong style={{ color: "var(--text-secondary)" }}>{comment.user?.name}</strong></span>
                          <span>·</span>
                          <span>On <Link href={`/blog/${comment.post?.id}`} style={{ color: "var(--accent)" }}>{comment.post?.title}</Link></span>
                          <span>·</span>
                          <span>{new Date(comment.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                        </div>
                        <p style={{ fontSize: 15, color: "var(--text-primary)", lineHeight: 1.5 }}>
                          {comment.comment_text}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteComment(comment.id)}
                        className="btn btn-danger"
                        style={{ fontSize: 12, padding: "4px 12px", flexShrink: 0 }}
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

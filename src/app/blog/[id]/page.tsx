"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Post, Comment, User } from "@/types";

export default function BlogPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [commentLoading, setCommentLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const fetchData = async () => {
      // Fetch post
      const res = await fetch(`/api/posts/${id}`);
      if (!res.ok) { setError("Post not found"); setLoading(false); return; }
      const data = await res.json();
      setPost(data.post);

      // Fetch comments
      const cRes = await fetch(`/api/posts/${id}/comments`);
      const cData = await cRes.json();
      setComments(cData.comments || []);

      // Fetch current user
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser) {
        const { data: profile } = await supabase.from("users").select("*").eq("id", authUser.id).single();
        setCurrentUser(profile as User);
      }

      setLoading(false);
    };

    fetchData();
  }, [id]);

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setCommentLoading(true);

    const res = await fetch(`/api/posts/${id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ comment_text: newComment }),
    });

    const data = await res.json();
    if (res.ok) {
      setComments(prev => [...prev, data.comment]);
      setNewComment("");
    }
    setCommentLoading(false);
  };

  const handleDelete = async () => {
    if (!confirm("Delete this post permanently?")) return;
    await fetch(`/api/posts/${id}`, { method: "DELETE" });
    router.push("/");
    router.refresh();
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm("Delete this comment?")) return;
    await fetch(`/api/posts/${id}/comments?commentId=${commentId}`, { method: "DELETE" });
    setComments(prev => prev.filter(c => c.id !== commentId));
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "120px 0" }}>
        <div className="spinner" style={{ width: 32, height: 32 }} />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div style={{ textAlign: "center", padding: "120px 0" }}>
        <h2>{error || "Post not found"}</h2>
        <Link href="/" className="btn btn-primary" style={{ marginTop: 20, display: "inline-flex" }}>
          ← Back to posts
        </Link>
      </div>
    );
  }

  const canEdit = currentUser && (currentUser.role === "admin" || currentUser.id === post.author_id);

  return (
    <div style={{ minHeight: "100vh", padding: "48px 0 80px" }}>
      <div className="container" style={{ maxWidth: 800 }}>
        {/* Back */}
        <Link href="/" style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          color: "var(--text-muted)",
          fontSize: 14,
          marginBottom: 32,
          transition: "color 0.2s",
        }}
          onMouseEnter={e => e.currentTarget.style.color = "var(--text-primary)"}
          onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
        >
          ← Back to all posts
        </Link>

        {/* Featured Image */}
        {post.image_url && (
          <div style={{
            width: "100%",
            height: 400,
            borderRadius: "var(--radius-lg)",
            overflow: "hidden",
            marginBottom: 40,
            position: "relative",
          }}>
            <Image src={post.image_url} alt={post.title} fill style={{ objectFit: "cover" }} sizes="800px" />
          </div>
        )}

        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            marginBottom: 16,
            flexWrap: "wrap",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 14, color: "var(--text-muted)" }}>
              {post.author && (
                <>
                  <span className={`badge badge-${post.author.role}`}>{post.author.role}</span>
                  <span>{post.author.name}</span>
                  <span>·</span>
                </>
              )}
              <span>{new Date(post.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span>
            </div>

            {canEdit && (
              <div style={{ display: "flex", gap: 8 }}>
                <Link href={`/blog/${id}/edit`} className="btn btn-secondary" style={{ fontSize: 13 }}>
                  Edit post
                </Link>
                <button onClick={handleDelete} className="btn btn-danger" style={{ fontSize: 13 }}>
                  Delete
                </button>
              </div>
            )}
          </div>

          <h1 style={{ fontSize: "clamp(28px, 4vw, 42px)", lineHeight: 1.2, marginBottom: 24 }}>
            {post.title}
          </h1>

          {/* AI Summary */}
          {post.summary && (
            <div style={{
              background: "var(--surface)",
              border: "1px solid rgba(200,169,110,0.25)",
              borderRadius: "var(--radius-lg)",
              padding: "20px 24px",
              marginBottom: 32,
            }}>
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: 12,
                fontWeight: 600,
                color: "var(--accent)",
                letterSpacing: "0.8px",
                textTransform: "uppercase",
                marginBottom: 10,
              }}>
                <span>✦</span> AI-Generated Summary
              </div>
              <p style={{ color: "var(--text-secondary)", lineHeight: 1.7, fontSize: 15 }}>
                {post.summary}
              </p>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="prose" style={{
          borderTop: "1px solid var(--border)",
          paddingTop: 40,
          marginBottom: 64,
        }}
          dangerouslySetInnerHTML={{ __html: post.body }}
        />

        {/* Comments */}
        <div style={{ borderTop: "1px solid var(--border)", paddingTop: 48 }}>
          <h2 style={{ fontSize: 24, marginBottom: 32 }}>
            Comments <span style={{ color: "var(--text-muted)", fontSize: 18 }}>({comments.length})</span>
          </h2>

          {/* Add comment form */}
          {currentUser ? (
            <form onSubmit={handleComment} style={{ marginBottom: 40 }}>
              <textarea
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                placeholder="Share your thoughts..."
                rows={4}
                style={{ resize: "vertical", marginBottom: 12 }}
              />
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button type="submit" className="btn btn-primary" disabled={commentLoading || !newComment.trim()}>
                  {commentLoading ? <><div className="spinner" /> Posting...</> : "Post Comment"}
                </button>
              </div>
            </form>
          ) : (
            <div style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
              padding: "20px",
              marginBottom: 40,
              textAlign: "center",
              color: "var(--text-secondary)",
            }}>
              <Link href="/auth" style={{ color: "var(--accent)" }}>Sign in</Link> to leave a comment.
            </div>
          )}

          {/* Comments list */}
          {comments.length === 0 ? (
            <p style={{ color: "var(--text-muted)", fontSize: 15 }}>No comments yet. Be the first!</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {comments.map(comment => (
                <div key={comment.id} style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius)",
                  padding: 20,
                }}>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 10,
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{
                        width: 32,
                        height: 32,
                        borderRadius: "50%",
                        background: "var(--surface-3)",
                        border: "1px solid var(--border)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 13,
                        fontWeight: 600,
                        color: "var(--accent)",
                      }}>
                        {comment.user?.name?.charAt(0).toUpperCase() || "?"}
                      </div>
                      <div>
                        <span style={{ fontSize: 14, fontWeight: 500 }}>{comment.user?.name || "Unknown"}</span>
                        <span style={{ fontSize: 12, color: "var(--text-muted)", marginLeft: 8 }}>
                          {new Date(comment.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        </span>
                      </div>
                    </div>
                    {currentUser?.role === "admin" && (
                      <button
                        onClick={() => handleDeleteComment(comment.id)}
                        className="btn btn-danger"
                        style={{ fontSize: 12, padding: "4px 10px" }}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                  <p style={{ fontSize: 15, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                    {comment.comment_text}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect, useCallback } from "react";
import PostCard from "@/components/PostCard";
import { Post } from "@/types";

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "6",
        search,
      });
      const res = await fetch(`/api/posts?${params}`);
      const data = await res.json();
      setPosts(data.posts || []);
      setTotalPages(data.totalPages || 1);
      setTotal(data.total || 0);
    } catch {
      console.error("Failed to fetch posts");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* Hero */}
      <div style={{
        borderBottom: "1px solid var(--border)",
        padding: "60px 0 48px",
        background: "linear-gradient(180deg, rgba(200,169,110,0.05) 0%, transparent 100%)",
      }}>
        <div className="container">
          <h1 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "clamp(36px, 5vw, 56px)",
            fontWeight: 700,
            marginBottom: 16,
            lineHeight: 1.15,
          }}>
            Ideas worth<br />
            <em style={{ color: "var(--accent)", fontStyle: "italic" }}>reading.</em>
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 18, maxWidth: 480, marginBottom: 32 }}>
            Explore insights, stories, and perspectives from our community of writers.
          </p>

          {/* Search */}
          <form onSubmit={handleSearch} style={{ display: "flex", gap: 10, maxWidth: 480 }}>
            <input
              type="text"
              placeholder="Search posts..."
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              style={{ flex: 1 }}
            />
            <button type="submit" className="btn btn-primary" style={{ flexShrink: 0 }}>
              Search
            </button>
            {search && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => { setSearch(""); setSearchInput(""); setPage(1); }}
                style={{ flexShrink: 0 }}
              >
                Clear
              </button>
            )}
          </form>
        </div>
      </div>

      {/* Posts */}
      <div className="container" style={{ padding: "48px 24px" }}>
        {search && (
          <p style={{ color: "var(--text-muted)", marginBottom: 24, fontSize: 14 }}>
            {total} result{total !== 1 ? "s" : ""} for &ldquo;{search}&rdquo;
          </p>
        )}

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "80px 0" }}>
            <div className="spinner" style={{ width: 32, height: 32 }} />
          </div>
        ) : posts.length === 0 ? (
          <div style={{
            textAlign: "center",
            padding: "80px 0",
            color: "var(--text-muted)",
          }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>✍️</div>
            <p style={{ fontSize: 18 }}>
              {search ? "No posts found for your search." : "No posts yet. Be the first to write!"}
            </p>
          </div>
        ) : (
          <>
            <div className="posts-grid">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 8,
                marginTop: 48,
              }}>
                <button
                  className="btn btn-secondary"
                  onClick={() => setPage(p => p - 1)}
                  disabled={page === 1}
                >
                  ← Previous
                </button>
                <div style={{ display: "flex", gap: 4 }}>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <button
                      key={p}
                      className="btn"
                      onClick={() => setPage(p)}
                      style={{
                        background: p === page ? "var(--accent)" : "var(--surface-2)",
                        color: p === page ? "#0a0a0b" : "var(--text-secondary)",
                        border: p === page ? "none" : "1px solid var(--border)",
                        minWidth: 40,
                        justifyContent: "center",
                      }}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <button
                  className="btn btn-secondary"
                  onClick={() => setPage(p => p + 1)}
                  disabled={page === totalPages}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

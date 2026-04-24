import Link from "next/link";
import Image from "next/image";
import { Post } from "@/types";

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const formattedDate = new Date(post.created_at).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <article className="card fade-in" style={{ display: "flex", flexDirection: "column" }}>
      {/* Featured Image */}
      <div style={{
        width: "100%",
        height: 200,
        background: "var(--surface-2)",
        position: "relative",
        overflow: "hidden",
      }}>
        {post.image_url ? (
          <Image
            src={post.image_url}
            alt={post.title}
            fill
            style={{ objectFit: "cover" }}
            sizes="(max-width: 768px) 100vw, 400px"
          />
        ) : (
          <div style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "linear-gradient(135deg, var(--surface-2), var(--surface-3))",
          }}>
            <span style={{ fontSize: 48, opacity: 0.2 }}>✍</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ padding: "20px 24px 24px", display: "flex", flexDirection: "column", flex: 1 }}>
        {/* Meta */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 12,
          fontSize: 13,
          color: "var(--text-muted)",
        }}>
          <span>{formattedDate}</span>
          {post.author && (
            <>
              <span>·</span>
              <span>{post.author.name}</span>
              <span className={`badge badge-${post.author.role}`} style={{ marginLeft: "auto" }}>
                {post.author.role}
              </span>
            </>
          )}
        </div>

        {/* Title */}
        <h2 style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: 20,
          fontWeight: 700,
          lineHeight: 1.3,
          marginBottom: 12,
          color: "var(--text-primary)",
        }}>
          <Link href={`/blog/${post.id}`} style={{
            transition: "color 0.2s",
          }}
            onMouseEnter={e => (e.currentTarget.style.color = "var(--accent)")}
            onMouseLeave={e => (e.currentTarget.style.color = "var(--text-primary)")}
          >
            {post.title}
          </Link>
        </h2>

        {/* AI Summary */}
        {post.summary && (
          <div style={{
            background: "var(--surface-2)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius)",
            padding: "12px 14px",
            marginBottom: 16,
            flex: 1,
          }}>
            <div style={{
              fontSize: 11,
              fontWeight: 600,
              color: "var(--accent)",
              letterSpacing: "0.8px",
              textTransform: "uppercase",
              marginBottom: 6,
              display: "flex",
              alignItems: "center",
              gap: 5,
            }}>
              <span>✦</span> AI Summary
            </div>
            <p style={{
              fontSize: 14,
              color: "var(--text-secondary)",
              lineHeight: 1.6,
              display: "-webkit-box",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}>
              {post.summary}
            </p>
          </div>
        )}

        {/* Read more */}
        <Link href={`/blog/${post.id}`} className="btn btn-secondary" style={{ alignSelf: "flex-start", marginTop: "auto" }}>
          Read more →
        </Link>
      </div>
    </article>
  );
}

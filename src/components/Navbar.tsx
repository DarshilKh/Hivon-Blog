"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { User } from "@/types";

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();

  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (authUser) {
        const { data: profile } = await supabase
          .from("users")
          .select("*")
          .eq("id", authUser.id)
          .single();
        setUser(profile as User);
      }
      setLoading(false);
    };

    fetchUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const { data: profile } = await supabase
          .from("users")
          .select("*")
          .eq("id", session.user.id)
          .single();
        setUser(profile as User);
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <nav style={{
      background: "rgba(10,10,11,0.95)",
      borderBottom: "1px solid var(--border)",
      backdropFilter: "blur(20px)",
      position: "sticky",
      top: 0,
      zIndex: 100,
    }}>
      <div className="container" style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: 64,
      }}>
        {/* Logo */}
        <Link href="/" style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: 22,
          fontWeight: 700,
          color: "var(--text-primary)",
          letterSpacing: "-0.5px",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}>
          <span style={{ color: "var(--accent)" }}>Hi</span>von
          <span style={{
            fontSize: 11,
            fontFamily: "'DM Sans', sans-serif",
            fontWeight: 400,
            color: "var(--text-muted)",
            letterSpacing: "0.5px",
            marginLeft: 2,
          }}>BLOG</span>
        </Link>

        {/* Desktop Nav */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Link href="/" className="btn btn-ghost" style={{
            fontSize: 14,
            color: pathname === "/" ? "var(--text-primary)" : "var(--text-secondary)",
          }}>
            Posts
          </Link>

          {!loading && (
            <>
              {user ? (
                <>
                  {(user.role === "author" || user.role === "admin") && (
                    <Link href="/blog/create" className="btn btn-ghost" style={{ fontSize: 14 }}>
                      Write
                    </Link>
                  )}
                  {user.role === "admin" && (
                    <Link href="/admin" className="btn btn-ghost" style={{ fontSize: 14 }}>
                      Admin
                    </Link>
                  )}
                  <Link href="/dashboard" className="btn btn-ghost" style={{ fontSize: 14 }}>
                    Dashboard
                  </Link>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    marginLeft: 8,
                    paddingLeft: 16,
                    borderLeft: "1px solid var(--border)",
                  }}>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{user.name}</div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "capitalize" }}>
                        {user.role}
                      </div>
                    </div>
                    <button onClick={handleSignOut} className="btn btn-ghost" style={{ fontSize: 13 }}>
                      Sign out
                    </button>
                  </div>
                </>
              ) : (
                <Link href="/auth" className="btn btn-primary">
                  Sign in
                </Link>
              )}
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

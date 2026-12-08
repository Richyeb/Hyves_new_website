"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { Loader2, Shield, Lock, Globe, Users } from "lucide-react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";

const BLOGS_ENDPOINT = "https://hyves-backend.onrender.com/api/blogs";

interface BlogPolicyItem {
  _id?: string;
  id?: string;
  title: string;
  slug?: string;
  content: string;
  excerpt?: string;
  category: "blog" | "career" | "policies" | "terms-of-service" | "privacy-policy" | "information-security-policy";
  status?: "draft" | "published";
  createdAt?: string;
  updatedAt?: string;
  date?: string;
}

const policies = [
  {
    id: "ims",
    title: "IMS Policy",
    description: "Integrated Management System policy for quality, security, and safety.",
    icon: Shield,
  },
  {
    id: "information-security-policy",
    title: "Information Security Policy",
    description: "Protecting the confidentiality, integrity, and availability of information assets.",
    icon: Lock,
  },
  {
    id: "terms-of-service",
    title: "Terms of Service",
    description: "Terms governing the use of our platform and services.",
    icon: Globe,
  },
  {
    id: "privacy-policy",
    title: "Privacy Policy",
    description: "How we handle and protect your personal information.",
    icon: Users,
  }
];

export default function Policies() {
  const [selectedPolicy, setSelectedPolicy] = useState("ims");
  const [backendPolicies, setBackendPolicies] = useState<BlogPolicyItem[]>([]);
  const [termsPolicies, setTermsPolicies] = useState<BlogPolicyItem[]>([]);
  const [privacyPolicies, setPrivacyPolicies] = useState<BlogPolicyItem[]>([]);
  const [informationSecurityPolicies, setInformationSecurityPolicies] = useState<BlogPolicyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedPolicyIds, setExpandedPolicyIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (hash && policies.some((policy) => policy.id === hash)) {
        setSelectedPolicy(hash);
      }
    };

    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  const fetchPolicies = async () => {
    setLoading(true);
    try {
      const backendBlogsRes = await fetch(BLOGS_ENDPOINT);
      if (!backendBlogsRes.ok) throw new Error("Unable to load policies.");
      const backendBlogsData = await backendBlogsRes.json();
      const backendBlogs: BlogPolicyItem[] = Array.isArray(backendBlogsData)
        ? backendBlogsData
        : backendBlogsData?.blogs || backendBlogsData?.data || [];

      const publishedPolicies = backendBlogs.filter((item) => item.status !== "draft" && item.content);
      const byCategory = (category: BlogPolicyItem["category"]) => publishedPolicies.filter((item) => item.category === category);
      setBackendPolicies(byCategory("policies"));
      setTermsPolicies(byCategory("terms-of-service"));
      setPrivacyPolicies(byCategory("privacy-policy"));
      setInformationSecurityPolicies(byCategory("information-security-policy"));
    } catch (error) {
      console.error("Error loading policies:", error);
      setBackendPolicies([]);
      setTermsPolicies([]);
      setPrivacyPolicies([]);
      setInformationSecurityPolicies([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolicies();

    // Listen for updates from admin via BroadcastChannel
    let bc: BroadcastChannel | null = null;
    try {
      if (typeof window !== "undefined" && "BroadcastChannel" in window) {
        bc = new BroadcastChannel("policies");
        bc.onmessage = (ev) => {
          if (ev.data?.type === "updated") {
            fetchPolicies();
          }
        };
      }
    } catch (e) {
      // ignore
    }

    return () => {
      if (bc) bc.close();
    };
  }, []);

  const activePolicy = useMemo(() => {
    return policies.find((policy) => policy.id === selectedPolicy) || policies[0];
  }, [selectedPolicy]);

  useEffect(() => {
    setExpandedPolicyIds({});
  }, [backendPolicies, termsPolicies, privacyPolicies, informationSecurityPolicies, selectedPolicy]);

  const getPolicyItemId = (policy: BlogPolicyItem) => policy._id || policy.id || policy.slug || policy.title;

  const getPolicyPreview = (policy: BlogPolicyItem) => {
    if (policy.excerpt?.trim()) return policy.excerpt.trim();

    return policy.content
      .replace(/[#*_`>[\]()]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 280);
  };

  const markdownComponents = {
    h1: ({ node, ...props }: any) => <h1 className="text-2xl font-bold text-hyves-black mt-6 mb-4" {...props} />,
    h2: ({ node, ...props }: any) => <h2 className="text-xl font-bold text-hyves-black mt-5 mb-3" {...props} />,
    h3: ({ node, ...props }: any) => <h3 className="text-lg font-bold text-hyves-black mt-4 mb-2" {...props} />,
    p: ({ node, ...props }: any) => <p className="text-slate-600 leading-relaxed mb-4" {...props} />,
    ul: ({ node, ...props }: any) => <ul className="list-disc list-inside space-y-2 mb-4 text-slate-600" {...props} />,
    ol: ({ node, ...props }: any) => <ol className="list-decimal list-inside space-y-2 mb-4 text-slate-600" {...props} />,
    li: ({ node, ...props }: any) => <li className="text-slate-600" {...props} />,
    strong: ({ node, ...props }: any) => <strong className="font-bold text-hyves-black" {...props} />,
    em: ({ node, ...props }: any) => <em className="italic text-slate-600" {...props} />,
    blockquote: ({ node, ...props }: any) => <blockquote className="border-l-4 border-hyves-gold pl-4 italic text-slate-600 my-4" {...props} />,
    code: ({ node, inline, ...props }: any) => inline ?
      <code className="bg-slate-100 rounded px-2 py-1 text-sm font-mono text-hyves-black" {...props} /> :
      <code className="bg-slate-100 rounded-lg p-4 block my-4 text-sm font-mono text-slate-600 overflow-auto" {...props} />,
  };

  const renderContent = () => {
    if (activePolicy.id === "ims") {
      const imsPolicies = backendPolicies;
      if (imsPolicies.length > 0) {
        return (
          <div className="space-y-6">
            {imsPolicies.map((policy) => {
              const policyId = getPolicyItemId(policy);
              const preview = getPolicyPreview(policy);
              const isExpanded = expandedPolicyIds[policyId];

              return (
                <article key={policyId} className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                  <h3 className="text-2xl font-bold text-hyves-black mb-3">{policy.title}</h3>

                  {isExpanded ? (
                    <div className="prose prose-sm max-w-none">
                      <ReactMarkdown components={markdownComponents}>{policy.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="text-slate-600 leading-relaxed mb-5">
                      {preview}
                      {preview.length < policy.content.trim().length ? "..." : ""}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => setExpandedPolicyIds((current) => ({ ...current, [policyId]: !isExpanded }))}
                    className="inline-flex items-center justify-center rounded-full bg-hyves-gold px-5 py-3 text-sm font-bold text-hyves-black transition-colors hover:bg-hyves-gold/90"
                  >
                    {isExpanded ? "Read Less" : "Read More"}
                  </button>
                </article>
              );
            })}
          </div>
        );
      }

      return null;
    }

    if (activePolicy.id === "terms-of-service") {
      return renderPolicyItems(termsPolicies);
    }

    if (activePolicy.id === "privacy-policy") {
      return renderPolicyItems(privacyPolicies);
    }

    if (activePolicy.id === "information-security-policy") {
      return renderPolicyItems(informationSecurityPolicies);
    }

    return null;
  };

  const renderPolicyItems = (items: BlogPolicyItem[]) => (
    <div className="space-y-6">
      {items.map((policy) => (
        <article key={getPolicyItemId(policy)} className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <h3 className="text-2xl font-bold text-hyves-black mb-3">{policy.title}</h3>
          <div className="prose prose-sm max-w-none">
            <ReactMarkdown components={markdownComponents}>{policy.content}</ReactMarkdown>
          </div>
        </article>
      ))}
    </div>
  );

  return (
    <div className="bg-hyves-bg min-h-screen">
      <section className="pt-24 pb-8 sm:pb-12 lg:pt-28 lg:pb-16 relative overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto text-center"
          >
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-hyves-black mb-3 sm:mb-4 leading-tight">
              Company Policies
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
              All of the company policies in one place for easy review and navigation.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="pb-12 sm:pb-20">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid gap-4 sm:gap-8 lg:gap-10 lg:grid-cols-[280px_1fr]">
            <aside className="space-y-4 min-w-0">
              <div className="rounded-2xl sm:rounded-3xl border border-slate-200 bg-white p-3 sm:p-6 shadow-sm">
                <h2 className="hidden lg:block text-lg font-bold text-hyves-black mb-4">Policies</h2>
                <nav aria-label="Policy sections" className="grid grid-cols-2 gap-2 sm:grid-cols-2 md:grid-cols-4 lg:block lg:space-y-2">
                  {policies.map((policy) => {
                    const Icon = policy.icon;
                    const isActive = policy.id === activePolicy.id;
                    return (
                      <Link
                        key={policy.id}
                        href={`/policies#${policy.id}`}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex min-w-0 items-center gap-2 rounded-xl border px-2.5 py-2.5 text-left text-sm transition-all sm:px-3 lg:mb-2 lg:w-full lg:items-start lg:rounded-2xl lg:px-4 lg:py-3 ${isActive ? "border-hyves-gold bg-hyves-gold/10 text-hyves-black" : "border-slate-200 bg-slate-50 text-slate-600 hover:border-hyves-gold/70 hover:bg-slate-100"}`}
                        onClick={() => setSelectedPolicy(policy.id)}
                      >
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-hyves-gold lg:h-10 lg:w-10 lg:rounded-2xl lg:bg-slate-100">
                          <Icon className="w-4 h-4 lg:w-5 lg:h-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="break-words font-semibold leading-tight">{policy.title}</p>
                          <span className="hidden lg:block lg:mt-1 lg:text-xs lg:font-normal lg:leading-relaxed lg:text-slate-500">{policy.description}</span>
                        </div>
                      </Link>
                    );
                  })}
                </nav>
              </div>
            </aside>

            <div className="min-w-0 rounded-2xl sm:rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 lg:p-8 shadow-sm">
              {loading ? (
                <div className="flex min-h-[240px] sm:min-h-[320px] items-center justify-center">
                  <Loader2 className="w-8 h-8 text-hyves-gold animate-spin" />
                </div>
              ) : (
                <>
                  <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm uppercase tracking-[0.2em] sm:tracking-[0.24em] text-hyves-gold">Policy</p>
                      <h2 className="text-2xl sm:text-3xl font-bold text-hyves-black mt-1 sm:mt-2 break-words">{activePolicy.title}</h2>
                    </div>
                    <div className="rounded-2xl bg-slate-50 px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm leading-relaxed text-slate-600 sm:max-w-sm">
                      {activePolicy.description}
                    </div>
                  </div>
                  <div className="min-w-0 space-y-5 sm:space-y-6 [&_article]:min-w-0 [&_article]:p-4 sm:[&_article]:p-6 [&_article_h3]:text-xl sm:[&_article_h3]:text-2xl [&_pre]:max-w-full [&_pre]:overflow-x-auto [&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto">
                    {renderContent()}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

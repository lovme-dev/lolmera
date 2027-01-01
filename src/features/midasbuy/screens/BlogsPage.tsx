import React, { useState, useEffect } from 'react';
import { Link } from '@/lib/source-navigation';
import { Calendar, Clock, User, Tag } from 'lucide-react';
import { supabase } from '@/lib/source-cloud';
import SEOHelmet from '@/features/midasbuy/components/SEO/SEOHelmet';
import { COUNTRY_GUIDES, guidePath } from '@/features/midasbuy/data/countryGuides';
import { COUNTRY_DATA } from '@/features/midasbuy/utils/gameSeoConfigs';
import { formatDistanceToNow } from 'date-fns';
import { ArrowRight, Globe2 } from 'lucide-react';
import { getFlag } from '@/features/midasbuy/utils/countryFlags';
import { Button } from '@/features/midasbuy/components/ui/button';

interface Blog {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featured_image_url?: string;
  author: string;
  published: boolean;
  meta_title?: string;
  meta_description?: string;
  tags?: string[];
  created_at: string;
  updated_at: string;
}

const BlogsPage = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      const { data, error } = await supabase
        .from('blogs')
        .select('*')
        .eq('published', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBlogs(data || []);
    } catch (error) {
      console.error('Error fetching blogs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAllTags = () => {
    const tagSet = new Set<string>();
    blogs.forEach(blog => {
      blog.tags?.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet);
  };

  const filteredBlogs = selectedTag 
    ? blogs.filter(blog => blog.tags?.includes(selectedTag))
    : blogs;

  const getReadingTime = (content: string) => {
    const wordsPerMinute = 200;
    const wordCount = content.split(/\s+/).length;
    return Math.ceil(wordCount / wordsPerMinute);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-blog-background">
        <SEOHelmet 
          title="Blogs - Midasbuy" 
          description="Read the latest gaming articles, tips, and news from Midasbuy"
          keywords="gaming blogs, midasbuy articles"
        />
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="mb-6 h-12 rounded bg-blog-surface"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="rounded-md border border-blog-border bg-blog-surface p-6">
                  <div className="mb-4 h-48 rounded bg-blog-surface-raised"></div>
                  <div className="mb-2 h-6 rounded bg-blog-surface-raised"></div>
                  <div className="mb-4 h-4 rounded bg-blog-surface-raised"></div>
                  <div className="h-4 rounded bg-blog-surface-raised"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-blog-background text-blog-foreground">
      <SEOHelmet 
        title="PUBG Mobile UC Guides by Country | Midasbuy Blog"
        description="PUBG Mobile UC top-up guides for Pakistan, Russia, Kazakhstan, Uzbekistan, Saudi Arabia, Turkey and more, in each country's own language."
        keywords="PUBG Mobile UC guide, buy UC, midasbuy blog, UC top up"
        canonicalUrl="/blogs"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "Blog",
          "name": "Midasbuy Blog",
          "url": "https://www.midasbuy.com.pk/blogs",
          "blogPost": COUNTRY_GUIDES.map((g) => ({ "@type": "BlogPosting", headline: g.h1, url: `https://www.midasbuy.com.pk${guidePath(g)}`, inLanguage: g.lang })),
        }}
      />
      
      <main>
        <header className="border-b border-blog-border bg-blog-surface px-4 py-12 text-center md:py-16">
          <div className="mx-auto max-w-4xl">
          <div className="mb-4 flex items-center justify-center gap-2 text-xs font-semibold uppercase text-blog-gold">
            <Globe2 className="h-4 w-4" aria-hidden="true" /> Country guides
          </div>
          <h1 className="mb-4 text-4xl font-bold text-blog-foreground md:text-5xl">
            PUBG Mobile UC Guides
          </h1>
          <p className="mx-auto max-w-2xl text-base leading-7 text-blog-muted md:text-lg">
            Step-by-step guides to buying PUBG Mobile UC safely, written for players in each country in their own language.
          </p>
          </div>
        </header>

        <div className="container mx-auto px-4 py-10 md:py-14">
        <section className="mb-12">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {COUNTRY_GUIDES.map((g) => (
              <Link key={g.country} to={guidePath(g)} dir={g.dir} lang={g.lang} className="group flex min-h-56 flex-col rounded-md border border-blog-border bg-blog-surface p-5 transition-colors hover:border-blog-gold/70 hover:bg-blog-surface-raised">
                <div className="mb-4 flex items-center justify-between" dir="ltr">
                  <span className="flex items-center gap-2 text-xs font-semibold uppercase text-blog-gold"><span className="text-lg" aria-hidden="true">{getFlag(g.country)}</span>{COUNTRY_DATA[g.country]?.name}</span>
                  <ArrowRight className="h-4 w-4 text-blog-muted transition-transform group-hover:translate-x-1 group-hover:text-blog-gold" aria-hidden="true" />
                </div>
                <h2 className="mb-3 text-lg font-semibold leading-7 text-blog-foreground">{g.h1}</h2>
                <p className="line-clamp-3 text-sm leading-6 text-blog-muted">{g.excerpt}</p>
                <span className="mt-auto pt-5 text-xs font-semibold text-blog-gold">Read guide</span>
              </Link>
            ))}
          </div>
        </section>

        {blogs.length === 0 ? null : (
          <>
            {/* Tags Filter */}
            {getAllTags().length > 0 && (
              <div className="mb-8">
                <div className="flex flex-wrap gap-2 justify-center">
                  <Button
                    size="sm"
                    variant={selectedTag ? 'outline' : 'default'}
                    onClick={() => setSelectedTag(null)}
                    className={!selectedTag ? 'bg-blog-gold text-blog-gold-foreground hover:bg-blog-gold/90' : 'border-blog-border bg-blog-surface text-blog-muted hover:bg-blog-surface-raised hover:text-blog-foreground'}
                  >
                    All Articles
                  </Button>
                  {getAllTags().map((tag) => (
                    <Button
                      key={tag}
                      size="sm"
                      variant={selectedTag === tag ? 'default' : 'outline'}
                      onClick={() => setSelectedTag(tag)}
                      className={selectedTag === tag ? 'bg-blog-gold text-blog-gold-foreground hover:bg-blog-gold/90' : 'border-blog-border bg-blog-surface text-blog-muted hover:bg-blog-surface-raised hover:text-blog-foreground'}
                    >
                      {tag}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Blog Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredBlogs.map((blog) => (
                <article 
                  key={blog.id} 
                  className="overflow-hidden rounded-md border border-blog-border bg-blog-surface transition-colors hover:border-blog-gold/60"
                >
                  {blog.featured_image_url && (
                    <div className="aspect-video overflow-hidden">
                      <img 
                        src={blog.featured_image_url} 
                        alt={blog.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  
                  <div className="p-6">
                    <header className="mb-4">
                      <h2 className="mb-2 line-clamp-2 text-xl font-bold text-blog-foreground">
                        <Link 
                          to={`/blog/${blog.slug}`}
                          className="transition-colors hover:text-blog-gold"
                        >
                          {blog.title}
                        </Link>
                      </h2>
                      
                      {blog.excerpt && (
                        <p className="line-clamp-3 text-sm text-blog-muted">
                          {blog.excerpt}
                        </p>
                      )}
                    </header>

                    <div className="mb-4 flex flex-wrap items-center gap-4 text-xs text-blog-muted">
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        <span>{blog.author}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span>{formatDistanceToNow(new Date(blog.created_at), { addSuffix: true })}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>{getReadingTime(blog.content)} min read</span>
                      </div>
                    </div>

                    {blog.tags && blog.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {blog.tags.slice(0, 3).map((tag) => (
                          <span 
                            key={tag}
                            className="inline-flex items-center gap-1 rounded bg-blog-surface-raised px-2 py-1 text-xs text-blog-muted"
                          >
                            <Tag className="h-2 w-2" />
                            {tag}
                          </span>
                        ))}
                        {blog.tags.length > 3 && (
                          <span className="text-xs text-blog-muted">
                            +{blog.tags.length - 3} more
                          </span>
                        )}
                      </div>
                    )}

                    <Link 
                      to={`/blog/${blog.slug}`}
                      className="inline-flex items-center text-sm font-medium text-blog-gold transition-colors hover:text-blog-gold/80"
                      aria-label={`Read full article: ${blog.title}`}
                    >
                      Read full article
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
        </div>
      </main>
    </div>
  );
};

export default BlogsPage;
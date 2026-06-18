import { useState, useMemo } from 'react'
import { useCRMStore } from '@/stores/useCRMStore'
import { PLATFORM_COLORS } from '@/lib/constants'
import { formatDate } from '@/lib/utils'
import { Header } from '@/components/layout/Header'
import { PageContainer } from '@/components/layout/PageContainer'
import { SearchBar } from '@/components/ui/SearchBar'
import { Select } from '@/components/ui/Select'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Tabs } from '@/components/ui/Tabs'
import { ChartBar } from '@/components/ui/ChartBar'
import { Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useUIStore } from '@/stores/useUIStore'
import { EmptyState } from '@/components/ui/EmptyState'
import { ImagePlus } from 'lucide-react'
import type { ContentPost, ContentStatus } from '@/types/crm.types'

const statusVariant: Record<ContentStatus, 'neutral' | 'accent' | 'warning' | 'success' | 'info'> = {
  Idea: 'neutral',
  Draft: 'info',
  Scheduled: 'warning',
  Posted: 'success',
  Archived: 'neutral',
}

export default function ContentPage() {
  const contentPosts = useCRMStore((s) => s.contentPosts)
  const addContentPost = useCRMStore((s) => s.addContentPost)
  const updateContentPost = useCRMStore((s) => s.updateContentPost)
  const preferences = useCRMStore((s) => s.preferences)
  const addToast = useUIStore((s) => s.addToast)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [tab, setTab] = useState('list')
  const [ideaText, setIdeaText] = useState('')

  const filtered = useMemo(() => {
    let result = [...contentPosts]
    if (search) {
      const q = search.toLowerCase()
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.caption.toLowerCase().includes(q) ||
          p.hashtags.some((h) => h.toLowerCase().includes(q))
      )
    }
    if (statusFilter) result = result.filter((p) => p.status === statusFilter)
    return result
  }, [contentPosts, search, statusFilter])

  const ideas = contentPosts.filter((p) => p.status === 'Idea' || p.status === 'Draft')
  const platformCounts = contentPosts.reduce(
    (acc, p) => {
      acc[p.platform] = (acc[p.platform] ?? 0) + 1
      return acc
    },
    {} as Record<string, number>
  )

  const handleAddIdea = () => {
    if (!ideaText.trim()) return
    addContentPost({
      platform: 'Instagram',
      type: 'Story',
      title: ideaText.slice(0, 50),
      caption: ideaText,
      hashtags: [],
      status: 'Idea',
      notes: '',
    })
    setIdeaText('')
    addToast({ type: 'success', message: 'Idea saved' })
  }

  const promoteIdea = (post: ContentPost) => {
    updateContentPost(post.id, { status: 'Draft' })
    addToast({ type: 'success', message: 'Promoted to draft' })
  }

  return (
    <>
      <Header title="Content" subtitle={`${contentPosts.length} posts tracked`} />
      <PageContainer>
        <Tabs
          tabs={[
            { id: 'list', label: 'All Posts' },
            { id: 'ideas', label: 'Idea Bank' },
            { id: 'stats', label: 'Performance' },
          ]}
          active={tab}
          onChange={setTab}
          className="mb-6"
        />

        {tab === 'list' && (
          <>
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <SearchBar value={search} onChange={setSearch} placeholder="Search content..." className="flex-1" />
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { value: '', label: 'All Statuses' },
                  { value: 'Idea', label: 'Idea' },
                  { value: 'Draft', label: 'Draft' },
                  { value: 'Scheduled', label: 'Scheduled' },
                  { value: 'Posted', label: 'Posted' },
                  { value: 'Archived', label: 'Archived' },
                ]}
                className="w-40"
              />
            </div>
            {filtered.length === 0 ? (
              <EmptyState
                icon={<ImagePlus className="h-12 w-12" />}
                title="No content tracked"
                description="Add your first post or save an idea in the Idea Bank tab."
                actionLabel="Save an Idea"
                onAction={() => setTab('ideas')}
              />
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((post) => (
                <Card key={post.id} padding="md">
                  <div className="flex items-start justify-between mb-2">
                    <span
                      className="text-xs font-medium px-2 py-0.5 rounded-[var(--radius-full)]"
                      style={{ backgroundColor: `${PLATFORM_COLORS[post.platform]}20`, color: PLATFORM_COLORS[post.platform] }}
                    >
                      {post.platform}
                    </span>
                    <Badge variant={statusVariant[post.status]}>{post.status}</Badge>
                  </div>
                  <p className="font-medium text-ink mb-1">{post.title}</p>
                  <p className="text-sm text-ink-muted line-clamp-2 mb-3">{post.caption}</p>
                  <div className="flex flex-wrap gap-1 mb-3">
                    <Badge variant="neutral" size="sm">{post.type}</Badge>
                    {post.hashtags.slice(0, 3).map((h) => (
                      <span key={h} className="text-xs text-ink-soft">{h}</span>
                    ))}
                  </div>
                  {post.postedDate && (
                    <p className="text-xs text-ink-soft">
                      Posted {formatDate(post.postedDate, preferences.dateFormat)}
                    </p>
                  )}
                  {post.performance && (
                    <div className="flex gap-3 mt-2 text-xs text-ink-muted">
                      <span>{post.performance.likes} likes</span>
                      <span>{post.performance.reach} reach</span>
                      <span>{post.performance.engagement}% eng.</span>
                    </div>
                  )}
                </Card>
              ))}
            </div>
            )}
          </>
        )}

        {tab === 'ideas' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card padding="md" className="lg:col-span-1">
              <h3 className="text-sm font-medium text-ink mb-3">Drop an Idea</h3>
              <Textarea
                value={ideaText}
                onChange={(e) => setIdeaText(e.target.value)}
                placeholder="Quick idea for a post, reel, or story..."
                className="mb-3"
              />
              <Button onClick={handleAddIdea} className="w-full">Save Idea</Button>
            </Card>
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ideas.map((post) => (
                <Card key={post.id} padding="md">
                  <Badge variant="neutral" className="mb-2">{post.status}</Badge>
                  <p className="text-sm text-ink mb-3">{post.caption}</p>
                  {post.status === 'Idea' && (
                    <Button variant="secondary" size="sm" onClick={() => promoteIdea(post)}>
                      Promote to Draft
                    </Button>
                  )}
                </Card>
              ))}
            </div>
          </div>
        )}

        {tab === 'stats' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card padding="md">
              <h3 className="text-sm font-medium text-ink mb-4">Posts by Platform</h3>
              <ChartBar
                data={Object.entries(platformCounts).map(([label, value]) => ({ label, value }))}
              />
            </Card>
            <Card padding="md">
              <h3 className="text-sm font-medium text-ink mb-4">Top Performing</h3>
              <div className="space-y-3">
                {contentPosts
                  .filter((p) => p.performance)
                  .sort((a, b) => (b.performance?.engagement ?? 0) - (a.performance?.engagement ?? 0))
                  .slice(0, 5)
                  .map((post) => (
                    <div key={post.id} className="flex justify-between items-center">
                      <span className="text-sm text-ink truncate">{post.title}</span>
                      <span className="text-sm text-accent font-medium">
                        {post.performance?.engagement}%
                      </span>
                    </div>
                  ))}
              </div>
            </Card>
          </div>
        )}
      </PageContainer>
    </>
  )
}

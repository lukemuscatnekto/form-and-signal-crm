import { useState } from 'react'
import { Copy, ExternalLink } from 'lucide-react'
import { useCRMStore } from '@/stores/useCRMStore'
import { useUIStore } from '@/stores/useUIStore'
import { formatCurrency, formatDate, getInstagramUrl } from '@/lib/utils'
import { Header } from '@/components/layout/Header'
import { PageContainer } from '@/components/layout/PageContainer'
import { SearchBar } from '@/components/ui/SearchBar'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/Avatar'
import { Tabs } from '@/components/ui/Tabs'

export default function ClientsPage() {
  const clients = useCRMStore((s) => s.clients)
  const projects = useCRMStore((s) => s.projects)
  const preferences = useCRMStore((s) => s.preferences)
  const addToast = useUIStore((s) => s.addToast)
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('all')

  const filtered = clients.filter(
    (c) =>
      c.businessName.toLowerCase().includes(search.toLowerCase()) ||
      c.name.toLowerCase().includes(search.toLowerCase())
  )

  const withTestimonials = filtered.filter((c) => c.testimonial)

  const copyTestimonial = (quote: string, business: string) => {
    navigator.clipboard.writeText(`"${quote}" — ${business}`)
    addToast({ type: 'success', message: 'Copied to clipboard' })
  }

  return (
    <>
      <Header title="Clients" subtitle={`${clients.length} clients`} />
      <PageContainer>
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <SearchBar value={search} onChange={setSearch} placeholder="Search clients..." className="flex-1" />
          <Tabs
            tabs={[
              { id: 'all', label: 'All Clients' },
              { id: 'testimonials', label: 'Testimonials' },
            ]}
            active={tab}
            onChange={setTab}
            variant="pills"
          />
        </div>

        {tab === 'testimonials' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {withTestimonials.map((client) => (
              <Card key={client.id} padding="md" className="border-l-2 border-l-accent">
                <p className="font-serif-italic text-ink text-lg mb-3">
                  &ldquo;{client.testimonial?.quote}&rdquo;
                </p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-ink">{client.businessName}</p>
                    <p className="text-xs text-ink-soft">
                      {client.testimonial?.platform} ·{' '}
                      {formatDate(client.testimonial?.date ?? '', preferences.dateFormat)}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyTestimonial(client.testimonial!.quote, client.businessName)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((client) => {
              const clientProjects = projects.filter((p) => p.clientId === client.id)
              return (
                <Card key={client.id} padding="md">
                  <div className="flex items-start gap-3 mb-4">
                    <Avatar name={client.businessName} size="lg" />
                    <div>
                      <p className="font-medium text-ink">{client.businessName}</p>
                      <p className="text-sm text-ink-muted">{client.name}</p>
                      <Badge variant="neutral" className="mt-1">{client.category}</Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                    <div>
                      <p className="label-sm">Projects</p>
                      <p className="text-ink">{clientProjects.length}</p>
                    </div>
                    <div>
                      <p className="label-sm">Revenue</p>
                      <p className="text-ink">
                        {formatCurrency(client.totalRevenue, preferences.currency)}
                      </p>
                    </div>
                  </div>

                  {client.testimonial && (
                    <p className="text-sm text-ink-muted font-serif-italic mb-4 line-clamp-2">
                      &ldquo;{client.testimonial.quote}&rdquo;
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {client.website && (
                      <a href={client.website} target="_blank" rel="noopener noreferrer">
                        <Button variant="ghost" size="sm" icon={<ExternalLink className="h-3 w-3" />}>
                          Website
                        </Button>
                      </a>
                    )}
                    {client.instagram && (
                      <a
                        href={getInstagramUrl(client.instagram)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-ink-soft self-center hover:text-accent transition-colors"
                      >
                        {client.instagram}
                      </a>
                    )}
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </PageContainer>
    </>
  )
}

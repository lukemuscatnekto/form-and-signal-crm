import { useNavigate } from 'react-router-dom'
import { useCRMStore } from '@/stores/useCRMStore'
import { PIPELINE_COLUMNS } from '@/lib/constants'
import { AvatarGroup } from '@/components/ui/Avatar'
import { Card } from '@/components/ui/Card'

export function PipelineOverview() {
  const navigate = useNavigate()
  const getLeadsByPipelineColumn = useCRMStore((s) => s.getLeadsByPipelineColumn)

  return (
    <Card padding="md">
      <h3 className="text-sm font-medium text-ink mb-4">Pipeline Overview</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {PIPELINE_COLUMNS.map((col) => {
          const leads = getLeadsByPipelineColumn(col)
          return (
            <button
              key={col}
              onClick={() => navigate('/pipeline')}
              className="card-interactive p-3 text-left"
            >
              <p className="label-sm mb-1">{col}</p>
              <p className="text-2xl font-semibold text-ink">{leads.length}</p>
              {leads.length > 0 && (
                <div className="mt-2">
                  <AvatarGroup
                    names={leads.slice(0, 3).map((l) => l.businessName)}
                    max={3}
                  />
                </div>
              )}
            </button>
          )
        })}
      </div>
    </Card>
  )
}

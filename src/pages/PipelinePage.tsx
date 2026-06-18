import { Header } from '@/components/layout/Header'
import { PageContainer } from '@/components/layout/PageContainer'
import { PipelineBoard } from '@/components/pipeline/PipelineBoard'

export default function PipelinePage() {
  return (
    <>
      <Header title="Pipeline" subtitle="Drag leads between stages" />
      <PageContainer noPadding>
        <div className="px-4 lg:px-8 py-6">
          <PipelineBoard />
        </div>
      </PageContainer>
    </>
  )
}

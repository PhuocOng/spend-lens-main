import { createFileRoute } from '@tanstack/react-router'
import HeroSection from '@/components/sections/HeroSection'
import FeaturesSection from '@/components/sections/FeaturesSection'
import HowItWorksSection from '@/components/sections/HowItWorksSection'
import TestimonialsSection from '@/components/sections/TestimonialsSection'
import FinalCTASection from '@/components/sections/FinalCTASection'

export const Route = createFileRoute('/_landing/_home/')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className='min-h-screen'>
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <TestimonialsSection />
      <FinalCTASection />
    </div>
  )
}

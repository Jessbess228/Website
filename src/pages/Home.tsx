import Box from '@mui/material/Box'
import { Footer } from '../components/Footer'
import { HeroResume } from '../components/HeroResume'
import { OsiLayersColumn } from '../components/OsiLayersColumn'
import { ProjectTile } from '../components/ProjectTile'
import { SectionHeading } from '../components/SectionHeading'
import { projects } from '../data/projects'

export function Home() {
  return (
    <Box component="main">
      <HeroResume />

      <Box sx={{ px: { xs: 2, sm: 3 } }}>
        <Box
          component="section"
          id="projects"
          sx={{
            py: { xs: 5, md: 7 },
            scrollMarginTop: 80,
            maxWidth: 1080,
            mx: 'auto',
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
              gap: { xs: 6, md: 5 },
              alignItems: 'start',
            }}
          >
            <Box>
              <SectionHeading eyebrow="Selected work" title="Projects" />
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: '1fr',
                  gap: 5,
                  alignItems: 'start',
                }}
              >
                {projects.map((project, i) => (
                  <ProjectTile key={project.slug} project={project} index={i} />
                ))}
              </Box>
            </Box>

            <Box>
              <OsiLayersColumn />
            </Box>
          </Box>
        </Box>

        <Box sx={{ maxWidth: 880, mx: 'auto' }}>
          <Footer />
        </Box>
      </Box>
    </Box>
  )
}
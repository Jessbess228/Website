import Box from '@mui/material/Box'
import { ListColumnStack } from './ListColumnStack'
import { SectionHeading } from './SectionHeading'

export function ListColumn() {
  return (
    <Box component="div" id="backend-projects" sx={{ scrollMarginTop: 80 }}>
      <Box sx={{ textAlign: 'center' }}>
        <SectionHeading title="Back-end Features" alignEyebrowGap />
      </Box>
      <Box
        id="backend-projects-panel"
        role="region"
        aria-label="backend projects"
        sx={{
          width: '100%',
          bgcolor: 'transparent',
        }}
      >
        <ListColumnStack />
      </Box>
    </Box>
  )
}
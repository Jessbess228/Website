import Box from '@mui/material/Box'
import { OsiLayerStack } from './OsiLayerStack'
import { SectionHeading } from './SectionHeading'

export function OsiLayersColumn() {
  return (
    <Box component="div" id="osi-layers" sx={{ scrollMarginTop: 80 }}>
      <Box sx={{ textAlign: 'center' }}>
        <SectionHeading title="OSI Layers of this site" alignEyebrowGap />
      </Box>
      <Box
        id="osi-layers-panel"
        role="region"
        aria-label="OSI layers interactive area"
        sx={{
          mx: 'auto',
          width: '100%',
          maxWidth: 360,
          bgcolor: 'transparent',
        }}
      >
        <OsiLayerStack />
      </Box>
    </Box>
  )
}
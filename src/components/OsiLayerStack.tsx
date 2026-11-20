import { useCallback, useState } from 'react'
import Box from '@mui/material/Box'
import Collapse from '@mui/material/Collapse'
import Typography from '@mui/material/Typography'
import { design as d, weight } from '../designTokens'
import { osiLayers } from '../data/osiLayers'

const rowFill = d.panel
/** Green stack — sage/ink accents only (no rose hairline on rows). */
const stackLine = 'rgba(138, 158, 138, 0.22)'
const stackRuleGradient = `linear-gradient(180deg, ${d.panel}, ${d.offWhite})`
const stackDivider = `1px solid ${stackLine}`

export function OsiLayerStack() {
  const [expanded, setExpanded] = useState<Set<number>>(() => new Set())

  const toggle = useCallback((layerNumber: number) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(layerNumber)) {
        next.delete(layerNumber)
      } else {
        next.add(layerNumber)
      }
      return next
    })
  }, [])

  return (
    <Box
      component="ul"
      sx={{
        listStyle: 'none',
        m: 0,
        p: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
      }}
    >
      {osiLayers.map((layer) => {
        const isOpen = expanded.has(layer.number)
        const panelId = `osi-layer-panel-${layer.number}`
        const controlId = `osi-layer-control-${layer.number}`

        return (
          <Box component="li" key={layer.number} sx={{ m: 0, p: 0 }}>
            <Box
              component="button"
              type="button"
              id={controlId}
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggle(layer.number)}
              sx={{
                display: 'grid',
                gridTemplateColumns: '1fr 2.75rem',
                alignItems: 'stretch',
                width: '100%',
                minHeight: 46,
                p: 0,
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                background: rowFill,
                transition: 'opacity 0.2s ease',
                '&:hover': { opacity: 0.92 },
                '&:hover .OsiLayer-name, &:focus-visible .OsiLayer-name': {
                  color: d.pillInk,
                },
                ...(isOpen && {
                  '& .OsiLayer-name': { color: d.pillInk, fontWeight: weight.bold },
                }),
                '&:focus-visible': {
                  outline: `2px solid ${d.sage}`,
                  outlineOffset: 3,
                },
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  px: 1.5,
                }}
              >
                <Typography
                  className="OsiLayer-name"
                  component="span"
                  sx={{
                    fontFamily: d.display,
                    fontWeight: weight.regular,
                    fontSize: { xs: 17, sm: 18 },
                    lineHeight: 1.2,
                    color: d.ink,
                    transition: 'color 0.2s ease',
                  }}
                >
                  {layer.name}
                </Typography>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: '#E4D8EC',
                  borderLeft: stackDivider,
                }}
              >
                <Typography
                  component="span"
                  sx={{
                    fontFamily: d.sans,
                    fontWeight: weight.bold,
                    fontSize: 12,
                    letterSpacing: '0.06em',
                    color: d.pillInk,
                  }}
                >
                  {layer.number}
                </Typography>
              </Box>
            </Box>

            <Collapse
              in={isOpen}
              timeout={250}
              unmountOnExit
              sx={{ '@media (prefers-reduced-motion: reduce)': { transitionDuration: '0ms !important' } }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'stretch',
                  width: '100%',
                }}
              >
                <Box
                  aria-hidden
                  sx={{
                    flexShrink: 0,
                    width: 2,
                    background: stackRuleGradient,
                  }}
                />
                <Typography
                  id={panelId}
                  role="region"
                  aria-labelledby={controlId}
                  sx={{
                    flex: 1,
                    m: 0,
                    py: 2,
                    mb: 0.25,
                    pl: 1.25,
                    pr: 0.5,
                    fontFamily: d.sans,
                    fontWeight: weight.regular,
                    fontSize: 16,
                    lineHeight: 1.65,
                    color: d.pillInk,
                    textAlign: 'justify',
                  }}
                >
                  {layer.description}
                </Typography>
              </Box>
            </Collapse>
          </Box>
        )
      })}
    </Box>
  )
}
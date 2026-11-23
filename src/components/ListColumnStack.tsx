import { useCallback, useState } from 'react'
import Box from '@mui/material/Box'
import Collapse from '@mui/material/Collapse'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { design as d, weight } from '../designTokens'
import { backendProjects } from '../data/backendProjects'

const rowFill = d.panel
const stackRuleGradient = `linear-gradient(180deg, ${d.panel}, ${d.offWhite})`

export function ListColumnStack() {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set())

  const toggle = useCallback((name: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(name)) {
        next.delete(name)
      } else {
        next.add(name)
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
      {backendProjects.map((item) => {
        const isOpen = expanded.has(item.name)
        const slug = item.name.toLowerCase().replace(/\s+/g, '-')
        const panelId = `list-column-panel-${slug}`
        const controlId = `list-column-control-${slug}`

        return (
          <Box component="li" key={item.name} sx={{ m: 0, p: 0 }}>
            <Box
              component="button"
              type="button"
              id={controlId}
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggle(item.name)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
                minHeight: 46,
                px: 1.5,
                border: 'none',
                cursor: 'pointer',
                textAlign: 'center',
                background: rowFill,
                transition: 'opacity 0.2s ease',
                '&:hover': { opacity: 0.92 },
                '&:hover .ListColumn-rowTitle, &:focus-visible .ListColumn-rowTitle': {
                  color: d.pillInk,
                },
                ...(isOpen && {
                  '& .ListColumn-rowTitle': { color: d.pillInk, fontWeight: weight.bold },
                }),
                '&:focus-visible': {
                  outline: `2px solid ${d.sage}`,
                  outlineOffset: 3,
                },
              }}
            >
              <Typography
                className="ListColumn-rowTitle"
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
                {item.name}
              </Typography>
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
                    whiteSpace: 'pre-line',
                  }}
                >
                  {item.description}
                  {item.codeUrl ? (
                    <>
                      <Link
                        href={item.codeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{
                          color: d.sage,
                          fontWeight: weight.bold,
                          textUnderlineOffset: 3,
                        }}
                      >
                        here
                      </Link>
                      {item.descriptionContinued ?? '.'}
                    </>
                  ) : null}
                </Typography>
              </Box>
            </Collapse>
          </Box>
        )
      })}
    </Box>
  )
}
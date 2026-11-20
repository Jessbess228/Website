import Typography from '@mui/material/Typography'
import { design as d, weight } from '../designTokens'

const eyebrowSx = {
  display: 'block',
  mb: 1,
  fontFamily: d.sans,
  fontWeight: weight.bold,
  fontSize: 11,
  textTransform: 'uppercase' as const,
  color: d.rose,
}

type SectionHeadingProps = {
  eyebrow?: string
  title: string
  /** Reserve the eyebrow row so the title lines up with a neighbouring column that has an eyebrow. */
  alignEyebrowGap?: boolean
}

export function SectionHeading({ eyebrow, title, alignEyebrowGap }: SectionHeadingProps) {
  return (
    <>
      {eyebrow ? (
        <Typography sx={eyebrowSx}>{eyebrow}</Typography>
      ) : alignEyebrowGap ? (
        <Typography sx={{ ...eyebrowSx, visibility: 'hidden' }} aria-hidden>
          .
        </Typography>
      ) : null}
      <Typography
        component="h2"
        sx={{
          mb: 4,
          fontFamily: d.display,
          fontWeight: weight.regular,
          fontSize: 32,
          color: d.ink,
        }}
      >
        {title}
      </Typography>
    </>
  )
}
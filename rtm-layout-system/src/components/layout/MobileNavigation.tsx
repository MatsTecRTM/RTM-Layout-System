import type { ReactNode } from "react"
import MenuIcon from "@mui/icons-material/Menu"
import Box from "@mui/material/Box"
import ButtonBase from "@mui/material/ButtonBase"
import Typography from "@mui/material/Typography"
import type { LayoutMenuItem } from "./SidebarMenu"

export const mobileNavigationHeight = "calc(4.5rem + env(safe-area-inset-bottom, 0px))"

interface MobileNavigationProps {
  items: LayoutMenuItem[]
  selectedId?: string
  onSelect: (id: string) => void
  onOpenDrawer: () => void
  drawerOpen: boolean
  drawerId: string
}

const actionSx = {
  minWidth: 0,
  minHeight: 44,
  flexDirection: "column",
  gap: "2px",
  px: 0.25,
  borderRadius: "10px",
  color: "text.secondary",
  "&[aria-current='page'], &[aria-expanded='true']": { color: "text.primary", fontWeight: 700 },
  "&:hover": { bgcolor: "action.hover" },
  "&.Mui-focusVisible": { outline: "2px solid currentColor", outlineOffset: -2 },
} as const

function NavigationContent({ icon, label, active }: { icon: ReactNode; label: string; active?: boolean }) {
  return (
    <>
      <Box
        component="span"
        aria-hidden
        sx={{
          width: 40,
          height: 24,
          display: "grid",
          placeItems: "center",
          borderRadius: "999px",
          bgcolor: active ? "action.selected" : undefined,
          fontSize: "0.95rem",
          fontWeight: 700,
          "& .MuiSvgIcon-root": { fontSize: "1.375rem" },
        }}
      >
        {icon}
      </Box>
      <Typography
        component="span"
        sx={{
          fontSize: "0.875rem",
          lineHeight: 1.15,
          fontWeight: "inherit",
          display: "-webkit-box",
          WebkitBoxOrient: "vertical",
          WebkitLineClamp: 2,
          overflow: "hidden",
          overflowWrap: "anywhere",
        }}
      >
        {label}
      </Typography>
    </>
  )
}

export default function MobileNavigation({ items, selectedId, onSelect, onOpenDrawer, drawerOpen, drawerId }: MobileNavigationProps) {
  return (
    <Box
      component="nav"
      aria-label="Mobile Schnellnavigation"
      sx={{
        position: "fixed",
        insetInline: 0,
        bottom: 0,
        zIndex: (theme) => theme.zIndex.appBar,
        boxSizing: "border-box",
        height: mobileNavigationHeight,
        pt: 0.5,
        pb: "calc(4px + env(safe-area-inset-bottom, 0px))",
        pl: "max(8px, env(safe-area-inset-left, 0px))",
        pr: "max(8px, env(safe-area-inset-right, 0px))",
        display: "grid",
        gridAutoFlow: "column",
        gridAutoColumns: "minmax(0, 1fr)",
        gap: 0.5,
        borderTop: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
      }}
    >
      {items.map((item) => {
        const active = selectedId === item.id
        return (
          <ButtonBase key={item.id} aria-current={active ? "page" : undefined} onClick={() => onSelect(item.id)} sx={actionSx}>
            <NavigationContent icon={item.icon ?? Array.from(item.label)[0]?.toUpperCase()} label={item.label} active={active} />
          </ButtonBase>
        )
      })}
      <ButtonBase
        aria-label="Seitenmenü öffnen"
        aria-haspopup="dialog"
        aria-expanded={drawerOpen}
        aria-controls={drawerOpen ? drawerId : undefined}
        onClick={onOpenDrawer}
        sx={actionSx}
      >
        <NavigationContent icon={<MenuIcon />} label="Menü" active={drawerOpen} />
      </ButtonBase>
    </Box>
  )
}

import type { ReactNode } from "react"
import { useId, useState } from "react"
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft"
import ChevronRightIcon from "@mui/icons-material/ChevronRight"
import CloseRoundedIcon from "@mui/icons-material/CloseRounded"
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined"
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded"
import ExpandMoreIcon from "@mui/icons-material/ExpandMore"
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined"
import MenuIcon from "@mui/icons-material/Menu"
import LanguageIcon from "@mui/icons-material/Language"
import Box from "@mui/material/Box"
import ButtonBase from "@mui/material/ButtonBase"
import Drawer from "@mui/material/Drawer"
import IconButton from "@mui/material/IconButton"
import Menu from "@mui/material/Menu"
import MenuItem from "@mui/material/MenuItem"
import Switch from "@mui/material/Switch"
import Toolbar from "@mui/material/Toolbar"
import Tooltip from "@mui/material/Tooltip"
import Typography from "@mui/material/Typography"
import AppBar from "@mui/material/AppBar"
import Avatar from "@mui/material/Avatar"
import useMediaQuery from "@mui/material/useMediaQuery"
import { useTheme } from "@mui/material/styles"
import SidebarMenu, { type LayoutMenuItem } from "./SidebarMenu"
import HoverMenu from "./HoverMenu"
import { useHoverMenu } from "./useHoverMenu"
import FooterBar, { type FooterBarProps } from "./FooterBar"
import MobileNavigation, { mobileNavigationHeight } from "./MobileNavigation"
import {
  defaultHeaderBackgroundDark,
  defaultHeaderBackgroundLight,
  defaultIconBackgroundDark,
  defaultIconBackgroundLight,
  defaultSidebarBackgroundDark,
  defaultSidebarBackgroundLight,
} from "../../theme/rtmTheme"
import { liquidSurface } from "../../theme/liquidSurface"

export type { LayoutMenuItem }

export interface LayoutLanguageOption {
  code: string
  label: string
}

export interface LayoutShellProps {
  variant: "sidebar" | "plain"
  showHeader?: boolean
  showFooter?: boolean
  productLogo?: ReactNode
  productIcon?: ReactNode
  productTitle?: string
  pages?: LayoutMenuItem[]
  selectedPage?: string
  onSelectPage?: (pageId: string) => void
  /** Below `sm` in the sidebar variant: up to four existing page IDs, ordered as shown in the bottom bar. */
  mobilePageIds?: readonly string[]
  /** Shows the page navigation as hover dropdown on the header logo (default: true when pages exist). */
  headerMenu?: boolean
  user?: { name: string } | null
  mode: "light" | "dark"
  onToggleTheme: () => void
  headerTitle?: string
  footerProps?: FooterBarProps
  onNavigateAccount?: () => void
  onNavigateSettings?: () => void
  onLogout?: () => void
  /** Whether the "edit page layout" mode is currently active (drives the switch in the user menu). */
  layoutEditMode?: boolean
  /** Adds an "edit page layout" switch to the user menu; the item is hidden when no handler is given. */
  onToggleLayoutEditMode?: () => void
  /** Label of the "edit page layout" menu item (default: "Seitenlayout bearbeiten"). */
  layoutEditLabel?: string
  headerBackgroundColor?: string
  sidebarBackgroundColor?: string
  iconBackgroundColor?: string
  languages?: LayoutLanguageOption[]
  selectedLanguage?: string
  onSelectLanguage?: (code: string) => void
  children: ReactNode
}

const drawerWidthExpanded = 280
const drawerWidthCollapsed = 76
const headerHeight = 64
const safeAreaTop = "env(safe-area-inset-top, 0px)"
const safeAreaRight = "env(safe-area-inset-right, 0px)"
const safeAreaBottom = "env(safe-area-inset-bottom, 0px)"
const safeAreaLeft = "env(safe-area-inset-left, 0px)"
const STORAGE_KEY_COLLAPSED = "rtm-layout-sidebar-collapsed"

const controlSx = {
  border: "1px solid",
  borderColor: "color-mix(in srgb, currentColor 12%, transparent)",
  borderRadius: "12px",
  minWidth: 44,
  minHeight: 44,
  flexShrink: 0,
  "&:hover, &[aria-haspopup][aria-expanded='true']": { bgcolor: "color-mix(in srgb, currentColor 8%, transparent)" },
  "&.Mui-focusVisible, &:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 },
} as const

const headerMenuSlots = {
  paper: {
    sx: {
      mt: 1,
      border: "1px solid",
      borderColor: "divider",
      borderRadius: "14px",
      "& .MuiMenu-list": { p: 0.75 },
      "& .MuiMenuItem-root": { minHeight: 44, borderRadius: "8px" },
    },
  },
} as const

function getMobileNavigationItems(pages: LayoutMenuItem[], pageIds: readonly string[]): LayoutMenuItem[] {
  const availablePages = new Map(pages.flatMap((page) => [page, ...(page.children ?? [])]).map((page) => [page.id, page]))
  const items: LayoutMenuItem[] = []
  for (const id of new Set(pageIds)) {
    const item = availablePages.get(id)
    if (item) items.push(item)
    if (items.length === 4) break
  }
  return items
}

function LayoutShell({
  variant,
  showHeader = true,
  showFooter = true,
  productLogo,
  productIcon,
  productTitle,
  pages = [],
  selectedPage,
  onSelectPage,
  mobilePageIds,
  headerMenu = true,
  user,
  mode,
  onToggleTheme,
  headerTitle,
  footerProps,
  onNavigateAccount,
  onNavigateSettings,
  onLogout,
  layoutEditMode = false,
  onToggleLayoutEditMode,
  layoutEditLabel = "Seitenlayout bearbeiten",
  headerBackgroundColor,
  sidebarBackgroundColor,
  iconBackgroundColor,
  languages,
  selectedLanguage,
  onSelectLanguage,
  children,
}: LayoutShellProps) {
  const hasSidebar = variant === "sidebar"
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"))
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const sidebarId = useId()
  const resolvedHeaderBg = headerBackgroundColor ?? (mode === "dark" ? defaultHeaderBackgroundDark : defaultHeaderBackgroundLight)
  const resolvedSidebarBg = sidebarBackgroundColor ?? (mode === "dark" ? defaultSidebarBackgroundDark : defaultSidebarBackgroundLight)
  const resolvedIconBg = iconBackgroundColor ?? (mode === "dark" ? defaultIconBackgroundDark : defaultIconBackgroundLight)
  const [collapsed, setCollapsed] = useState(() => {
    const stored = globalThis.localStorage.getItem(STORAGE_KEY_COLLAPSED)
    return stored ? (JSON.parse(stored) as boolean) : false
  })
  const sidebarCollapsed = !isMobile && collapsed
  const drawerWidth = sidebarCollapsed ? drawerWidthCollapsed : drawerWidthExpanded
  const [userMenuAnchor, setUserMenuAnchor] = useState<HTMLElement | null>(null)
  const userMenuOpen = Boolean(userMenuAnchor)
  const [languageMenuAnchor, setLanguageMenuAnchor] = useState<HTMLElement | null>(null)
  const languageMenuOpen = Boolean(languageMenuAnchor)
  const mobileItems = isMobile && hasSidebar && onSelectPage && mobilePageIds
    ? getMobileNavigationItems(pages, mobilePageIds)
    : []
  const hasMobileNavigation = mobileItems.length > 0
  const headerNav = useHoverMenu()
  const hasHeaderMenu = headerMenu && !hasMobileNavigation && pages.length > 0

  const handleHeaderNavSelect = (pageId: string) => {
    headerNav.close()
    onSelectPage?.(pageId)
  }

  const handleToggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev
      globalThis.localStorage.setItem(STORAGE_KEY_COLLAPSED, JSON.stringify(next))
      return next
    })
  }

  const handleUserMenuClose = () => setUserMenuAnchor(null)
  const handleLanguageMenuClose = () => setLanguageMenuAnchor(null)
  const handleMobileSidebarOpen = () => {
    headerNav.close()
    setMobileSidebarOpen(true)
  }
  const sidebarToggleLabel = collapsed ? "Menü ausklappen" : "Menü einklappen"

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        boxSizing: "border-box",
        minHeight: "100vh",
        "@supports (height: 100dvh)": { minHeight: "100dvh" },
        pl: safeAreaLeft,
        pr: safeAreaRight,
        bgcolor: "background.default",
        color: "text.primary",
      }}
    >
      {showHeader && (
        <AppBar
          position="fixed"
          elevation={0}
          sx={{
            zIndex: (theme) => theme.zIndex.drawer + 1,
            ...liquidSurface(resolvedHeaderBg),
            color: (theme) => theme.palette.getContrastText(resolvedHeaderBg),
            borderBottom: "1px solid color-mix(in srgb, currentColor 12%, transparent)",
            pt: safeAreaTop,
            pl: safeAreaLeft,
            pr: safeAreaRight,
          }}
        >
          <Toolbar variant="dense" disableGutters sx={{ minHeight: headerHeight - 1, px: { xs: 1.5, sm: 2.5 }, justifyContent: "space-between", gap: 1 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1, sm: 1.5 }, minWidth: 0 }}>
              {hasSidebar && isMobile && !hasMobileNavigation && (
                <IconButton color="inherit" aria-label="Seitenmenü öffnen" aria-haspopup="dialog" aria-controls={mobileSidebarOpen ? sidebarId : undefined} aria-expanded={mobileSidebarOpen} onClick={handleMobileSidebarOpen} sx={controlSx}>
                  <MenuIcon fontSize="small" />
                </IconButton>
              )}
              {productLogo && (
                <Box
                  role={hasHeaderMenu ? "button" : undefined}
                  tabIndex={hasHeaderMenu ? 0 : undefined}
                  aria-label={hasHeaderMenu ? "Navigation öffnen" : undefined}
                  aria-haspopup={hasHeaderMenu ? "menu" : undefined}
                  aria-expanded={hasHeaderMenu ? headerNav.isOpen : undefined}
                  onMouseEnter={hasHeaderMenu ? (event) => headerNav.open(event.currentTarget, undefined) : undefined}
                  onMouseLeave={hasHeaderMenu ? headerNav.scheduleClose : undefined}
                  onClick={hasHeaderMenu ? (event) => headerNav.open(event.currentTarget, undefined) : undefined}
                  onKeyDown={
                    hasHeaderMenu
                      ? (event) => {
                          if (event.key === "Enter" || event.key === " " || event.key === "ArrowDown") {
                            event.preventDefault()
                            headerNav.open(event.currentTarget, undefined)
                          } else if (event.key === "Escape") {
                            headerNav.close()
                          }
                        }
                      : undefined
                  }
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    height: 44,
                    minWidth: 0,
                    maxWidth: { xs: 120, sm: 220 },
                    cursor: hasHeaderMenu ? "pointer" : undefined,
                    borderRadius: "12px",
                    px: hasHeaderMenu ? 0.75 : 0,
                    "&:hover, &[aria-expanded='true']": hasHeaderMenu ? { bgcolor: "color-mix(in srgb, currentColor 8%, transparent)" } : undefined,
                    "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2 },
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", height: "100%", minWidth: 0, overflow: "hidden", "& img": { maxWidth: "100%", maxHeight: "100%", objectFit: "contain" } }}>
                    {productLogo}
                  </Box>
                  {hasHeaderMenu && (
                    <ExpandMoreIcon
                      fontSize="small"
                      sx={{
                        ml: 0.5,
                        flexShrink: 0,
                        transition: (theme) => theme.transitions.create("transform"),
                        transform: headerNav.isOpen ? "rotate(180deg)" : "none",
                        "@media (prefers-reduced-motion: reduce)": { transition: "none" },
                      }}
                    />
                  )}
                </Box>
              )}
              {hasHeaderMenu && (
                <HoverMenu
                  open={headerNav.isOpen}
                  anchorEl={headerNav.anchorEl}
                  items={pages}
                  selectedId={selectedPage}
                  onSelect={handleHeaderNavSelect}
                  placement="bottom-start"
                  onMouseEnter={headerNav.cancelClose}
                  onMouseLeave={headerNav.scheduleClose}
                  onClose={headerNav.close}
                  onClickAway={(event) => {
                    if (headerNav.anchorEl?.contains(event.target as Node)) return
                    headerNav.close()
                  }}
                />
              )}
              <Typography
                component="div"
                noWrap
                sx={{
                  display: { xs: productLogo ? "none" : "block", sm: "block" },
                  fontSize: { xs: "0.95rem", sm: "1.0625rem" },
                  fontWeight: 700,
                  letterSpacing: "-0.02em",
                  ...(productLogo && { pl: 1.5, borderLeft: "1px solid color-mix(in srgb, currentColor 14%, transparent)" }),
                }}
              >
                {headerTitle ?? "RTM Layout System"}
              </Typography>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0.5, sm: 1 }, flexShrink: 0 }}>
              {languages && languages.length > 0 && (
                <>
                  <IconButton
                    color="inherit"
                    onClick={(e) => setLanguageMenuAnchor(e.currentTarget)}
                    aria-label="Change language"
                    aria-haspopup="menu"
                    aria-expanded={languageMenuOpen}
                    sx={controlSx}
                  >
                    <LanguageIcon fontSize="small" />
                  </IconButton>
                  <Menu
                    anchorEl={languageMenuAnchor}
                    open={languageMenuOpen}
                    onClose={handleLanguageMenuClose}
                    slotProps={headerMenuSlots}
                  >
                    {languages.map((language) => (
                      <MenuItem
                        key={language.code}
                        selected={selectedLanguage === language.code}
                        onClick={() => {
                          onSelectLanguage?.(language.code)
                          handleLanguageMenuClose()
                        }}
                      >
                        {language.label}
                      </MenuItem>
                    ))}
                  </Menu>
                </>
              )}
              <IconButton color="inherit" onClick={onToggleTheme} aria-label="Toggle light dark" sx={controlSx}>
                {mode === "dark" ? <LightModeOutlinedIcon fontSize="small" /> : <DarkModeOutlinedIcon fontSize="small" />}
              </IconButton>
              {user ? (
                <>
                  <ButtonBase
                    aria-label={`${user.name}: Kontomenü`}
                    aria-haspopup="menu"
                    aria-expanded={userMenuOpen}
                    sx={{ ...controlSx, gap: 1, px: { xs: 0.5, sm: 0.75 }, color: "inherit" }}
                    onClick={(event) => setUserMenuAnchor(event.currentTarget)}
                  >
                    <Avatar component="span" aria-hidden sx={{ width: 30, height: 30, fontSize: "0.875rem", fontWeight: 700, bgcolor: "color-mix(in srgb, currentColor 12%, transparent)", color: "inherit" }}>{user.name.charAt(0)}</Avatar>
                    <Typography component="span" variant="body2" noWrap sx={{ display: { xs: "none", sm: "block" }, maxWidth: { sm: 112, md: 160 }, fontWeight: 600 }}>{user.name}</Typography>
                    <ExpandMoreIcon fontSize="small" sx={{ display: { xs: "none", sm: "block" } }} />
                  </ButtonBase>
                  <Menu anchorEl={userMenuAnchor} open={userMenuOpen} onClose={handleUserMenuClose} slotProps={headerMenuSlots}>
                    <MenuItem
                      onClick={() => {
                        handleUserMenuClose()
                        onNavigateAccount?.()
                      }}
                    >
                      Account
                    </MenuItem>
                    <MenuItem
                      onClick={() => {
                        handleUserMenuClose()
                        onNavigateSettings?.()
                      }}
                    >
                      Einstellungen
                    </MenuItem>
                    <MenuItem>
                      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: 200 }}>
                        <span>Dark Mode</span>
                        <Switch checked={mode === "dark"} onChange={onToggleTheme} />
                      </Box>
                    </MenuItem>
                    {onToggleLayoutEditMode && (
                      <MenuItem
                        role="menuitemcheckbox"
                        aria-checked={layoutEditMode}
                        onClick={() => {
                          handleUserMenuClose()
                          onToggleLayoutEditMode()
                        }}
                      >
                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: 200 }}>
                          <span>{layoutEditLabel}</span>
                          <Switch checked={layoutEditMode} tabIndex={-1} disableRipple />
                        </Box>
                      </MenuItem>
                    )}
                    <MenuItem
                      onClick={() => {
                        handleUserMenuClose()
                        onLogout?.()
                      }}
                    >
                      Logout
                    </MenuItem>
                  </Menu>
                </>
              ) : (
                <Typography variant="body2" sx={{ px: { xs: 0.5, sm: 1 }, opacity: 0.75 }}>
                  Gast
                </Typography>
              )}
            </Box>
          </Toolbar>
        </AppBar>
      )}

      <Box sx={{ display: "flex", flex: 1, width: "100%", boxSizing: "border-box" }}>
        {hasSidebar && isMobile && !showHeader && !hasMobileNavigation && (
          <IconButton
            aria-label="Seitenmenü öffnen"
            aria-haspopup="dialog"
            aria-controls={mobileSidebarOpen ? sidebarId : undefined}
            aria-expanded={mobileSidebarOpen}
            onClick={handleMobileSidebarOpen}
            sx={{ ...controlSx, position: "fixed", top: `calc(8px + ${safeAreaTop})`, left: `calc(8px + ${safeAreaLeft})`, zIndex: (theme) => theme.zIndex.drawer - 1, bgcolor: "background.paper", color: "text.primary" }}
          >
            <MenuIcon fontSize="small" />
          </IconButton>
        )}
        {hasSidebar && (
          <Drawer
            variant={isMobile ? "temporary" : "permanent"}
            open={isMobile ? mobileSidebarOpen : true}
            onClose={() => setMobileSidebarOpen(false)}
            slotProps={{
              // Make the opener available to assistive technology before focus returns to it.
              root: { closeAfterTransition: false },
              paper: { id: sidebarId, "aria-label": isMobile ? "Seitenmenü" : undefined },
            }}
            sx={{
              width: isMobile ? 0 : drawerWidth,
              flexShrink: 0,
              zIndex: isMobile ? (theme) => theme.zIndex.modal : undefined,
              transition: isMobile ? undefined : (theme) => theme.transitions.create("width"),
              "@media (prefers-reduced-motion: reduce)": { transition: "none" },
              [`& .MuiDrawer-paper`]: {
                width: isMobile ? `min(320px, calc(100% - max(8px, ${safeAreaLeft}) - max(8px, ${safeAreaRight})))` : drawerWidth,
                boxSizing: "border-box",
                top: isMobile ? `max(8px, ${safeAreaTop})` : showHeader ? `calc(${headerHeight}px + ${safeAreaTop})` : safeAreaTop,
                bottom: isMobile ? `max(8px, ${safeAreaBottom})` : safeAreaBottom,
                left: isMobile ? `max(8px, ${safeAreaLeft})` : safeAreaLeft,
                height: "auto",
                borderRadius: isMobile ? "20px" : 0,
                border: isMobile ? "1px solid color-mix(in srgb, currentColor 12%, transparent)" : 0,
                borderRight: "1px solid color-mix(in srgb, currentColor 12%, transparent)",
                ...liquidSurface(resolvedSidebarBg),
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                ...(!isMobile && {
                  transition: theme.transitions.create("width"),
                  "@media (prefers-reduced-motion: reduce)": { transition: "none" },
                }),
              },
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: sidebarCollapsed ? "center" : "flex-start",
                gap: 1.25,
                flexShrink: 0,
                p: sidebarCollapsed ? 1.5 : 2,
                borderBottom: "1px solid color-mix(in srgb, currentColor 10%, transparent)",
              }}
            >
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  flexShrink: 0,
                  display: "grid",
                  placeItems: "center",
                  bgcolor: resolvedIconBg,
                  color: (theme) => theme.palette.getContrastText(resolvedIconBg),
                  border: "1px solid color-mix(in srgb, currentColor 12%, transparent)",
                  borderRadius: "12px",
                  "& img": { maxWidth: "100%", maxHeight: 42, objectFit: "contain" },
                }}
              >
                {productIcon ?? <DashboardRoundedIcon fontSize="small" />}
              </Box>
              {!sidebarCollapsed && (
                <Typography noWrap sx={{ minWidth: 0, flex: 1, fontWeight: 700, letterSpacing: "-0.02em" }}>
                  {productTitle ?? "Produkt"}
                </Typography>
              )}
              {isMobile && (
                <IconButton autoFocus color="inherit" sx={controlSx} aria-label="Seitenmenü schließen" onClick={() => setMobileSidebarOpen(false)}>
                  <CloseRoundedIcon fontSize="small" />
                </IconButton>
              )}
            </Box>

            <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden" }}>
              {!sidebarCollapsed && pages.length > 0 && (
                <Typography aria-hidden sx={{ px: 2.5, pt: 2, fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", opacity: 0.72 }}>
                  Navigation
                </Typography>
              )}
              <SidebarMenu items={pages} collapsed={sidebarCollapsed} selectedId={selectedPage} onSelect={(pageId) => {
                if (isMobile) setMobileSidebarOpen(false)
                onSelectPage?.(pageId)
              }} />
            </Box>
            {!isMobile && (
              <Box sx={{ display: "flex", justifyContent: "center", p: 1.25, borderTop: "1px solid color-mix(in srgb, currentColor 10%, transparent)" }}>
                <Tooltip title={sidebarCollapsed ? sidebarToggleLabel : ""} placement="right" arrow>
                  <ButtonBase
                    aria-label={sidebarToggleLabel}
                    aria-expanded={!sidebarCollapsed}
                    aria-controls={sidebarId}
                    onClick={handleToggleCollapsed}
                    sx={{ ...controlSx, width: sidebarCollapsed ? 44 : "100%", justifyContent: sidebarCollapsed ? "center" : "flex-start", gap: 0.75, px: sidebarCollapsed ? 0 : 1, color: "inherit" }}
                  >
                    {sidebarCollapsed ? <ChevronRightIcon fontSize="small" /> : <ChevronLeftIcon fontSize="small" />}
                    {!sidebarCollapsed && <Typography component="span" variant="body2" noWrap>{sidebarToggleLabel}</Typography>}
                  </ButtonBase>
                </Tooltip>
              </Box>
            )}
          </Drawer>
        )}

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            width: "100%",
            minWidth: 0,
            boxSizing: "border-box",
            p: 2,
            pt: (theme) => `calc(${showHeader ? `${headerHeight + 8}px` : theme.spacing(isMobile && hasSidebar && !hasMobileNavigation ? 7 : 2)} + ${safeAreaTop})`,
            pb: (theme) => `calc(${theme.spacing(2)} + ${hasMobileNavigation ? mobileNavigationHeight : safeAreaBottom})`,
            display: "flex",
            flexDirection: "column",
            ...(hasMobileNavigation && { "& :focus": { scrollMarginBottom: mobileNavigationHeight } }),
            transition: (theme) => theme.transitions.create("margin"),
          }}
        >
          <Box sx={{ flex: 1, minWidth: 0 }}>{children}</Box>
          {showFooter && <FooterBar {...footerProps} />}
        </Box>
      </Box>
      {hasMobileNavigation && onSelectPage && (
        <MobileNavigation
          items={mobileItems}
          selectedId={selectedPage}
          onSelect={onSelectPage}
          onOpenDrawer={handleMobileSidebarOpen}
          drawerOpen={mobileSidebarOpen}
          drawerId={sidebarId}
        />
      )}
    </Box>
  )
}

export default LayoutShell

import { useState } from "react"
import type { ReactNode } from "react"
import Box from "@mui/material/Box"
import Collapse from "@mui/material/Collapse"
import ExpandMoreIcon from "@mui/icons-material/ExpandMore"
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord"
import List from "@mui/material/List"
import ListItemButton from "@mui/material/ListItemButton"
import Tooltip from "@mui/material/Tooltip"
import Typography from "@mui/material/Typography"
import HoverMenu from "./HoverMenu"
import { useHoverMenu } from "./useHoverMenu"

export interface LayoutMenuItem {
  id: string
  label: string
  icon?: ReactNode
  children?: LayoutMenuItem[]
}

export interface SidebarMenuProps {
  items: LayoutMenuItem[]
  collapsed: boolean
  selectedId?: string
  onSelect?: (id: string) => void
}

function containsId(item: LayoutMenuItem, targetId: string): boolean {
  return item.id === targetId || (item.children?.some((child) => containsId(child, targetId)) ?? false)
}

function findParentId(items: LayoutMenuItem[], targetId?: string): string | null {
  if (!targetId) return null
  const parent = items.find((item) => item.children?.some((child) => containsId(child, targetId)))
  return parent?.id ?? null
}

function isItemOrChildSelected(item: LayoutMenuItem, selectedId?: string): boolean {
  if (!selectedId) return false
  return containsId(item, selectedId)
}

const STORAGE_KEY_EXPANDED = "rtm-layout-sidebar-expanded"

const rowSx = {
  width: "100%",
  minWidth: 0,
  gap: 1.25,
  borderRadius: "10px",
  textAlign: "left",
  "&:hover, &[aria-haspopup='menu'][aria-expanded='true']": {
    bgcolor: "color-mix(in srgb, currentColor 7%, transparent)",
  },
  "&.Mui-selected, &.Mui-selected:hover": {
    bgcolor: "color-mix(in srgb, var(--rtm-sidebar-accent) 15%, transparent)",
  },
  "&.Mui-selected::before": {
    content: '""',
    position: "absolute",
    insetInlineStart: 0,
    width: 3,
    height: 18,
    borderRadius: 2,
    bgcolor: "var(--rtm-sidebar-accent)",
  },
  "&.Mui-focusVisible, &.Mui-selected.Mui-focusVisible": {
    outline: "2px solid currentColor",
    outlineOffset: -2,
  },
} as const

function SidebarMenu({ items, collapsed, selectedId, onSelect }: SidebarMenuProps) {
  const [expandedId, setExpandedId] = useState<string | null>(() => {
    const stored = globalThis.localStorage.getItem(STORAGE_KEY_EXPANDED)
    return stored && stored.length > 0 ? stored : findParentId(items, selectedId)
  })

  // Third-level groups (e.g. Accounting › Expenses › …) open automatically around the selected page.
  const [groupToggles, setGroupToggles] = useState<Record<string, boolean>>({})

  const updateExpandedId = (id: string | null) => {
    setExpandedId(id)
    globalThis.localStorage.setItem(STORAGE_KEY_EXPANDED, id ?? "")
  }

  // Flyout with the subcategories of a parent item while the sidebar is collapsed.
  const flyout = useHoverMenu<LayoutMenuItem>()
  const flyoutItem = collapsed && flyout.isOpen ? flyout.payload : undefined

  const handleSelect = (id: string) => {
    flyout.close()
    onSelect?.(id)
  }

  const handleParentClick = (item: LayoutMenuItem, target: HTMLElement) => {
    if (item.children?.length) {
      if (collapsed) {
        // Touch devices have no hover: the first tap opens the flyout, a second tap opens the overview.
        if (flyoutItem?.id === item.id) handleSelect(item.id)
        else flyout.open(target, item)
        return
      }
      updateExpandedId(expandedId === item.id ? null : item.id)
      return
    }
    handleSelect(item.id)
  }

  const renderChild = (child: LayoutMenuItem): ReactNode => {
    const isChildSelected = selectedId === child.id
    const grandchildren = child.children ?? []
    const isGroup = grandchildren.length > 0
    const groupOpen = isGroup && (groupToggles[child.id] ?? isItemOrChildSelected(child, selectedId))
    return (
      <Box key={child.id}>
        <ListItemButton
          component="button"
          selected={isChildSelected}
          aria-current={isChildSelected ? "page" : undefined}
          aria-expanded={isGroup ? groupOpen : undefined}
          onClick={() => isGroup ? setGroupToggles({ ...groupToggles, [child.id]: !groupOpen }) : handleSelect(child.id)}
          sx={{ ...rowSx, px: 1, minHeight: 44 }}
        >
          <Box component="span" aria-hidden sx={{ width: 20, flexShrink: 0, display: "grid", placeItems: "center", opacity: isChildSelected ? 1 : 0.7, "& .MuiSvgIcon-root": { fontSize: child.icon ? "1.125rem" : 8 } }}>
            {child.icon ?? <FiberManualRecordIcon />}
          </Box>
          <Typography component="span" variant="body2" sx={{ flex: 1, minWidth: 0, fontWeight: isChildSelected || (isGroup && isItemOrChildSelected(child, selectedId)) ? 700 : 400, overflowWrap: "anywhere" }}>
            {child.label}
          </Typography>
          {isGroup && (
            <ExpandMoreIcon fontSize="small" sx={{ flexShrink: 0, opacity: 0.7, transform: groupOpen ? "rotate(180deg)" : "none" }} />
          )}
        </ListItemButton>
        {isGroup && (
          <Collapse in={groupOpen} timeout="auto" unmountOnExit>
            <List
              component="div"
              disablePadding
              sx={{
                display: "grid",
                gap: 0.25,
                mt: 0.25,
                marginInlineStart: "18px",
                paddingInlineStart: "8px",
                borderInlineStart: "1px solid color-mix(in srgb, currentColor 12%, transparent)",
              }}
            >
              {grandchildren.map((grandchild) => renderChild(grandchild))}
            </List>
          </Collapse>
        )}
      </Box>
    )
  }

  return (
    <List
      component="nav"
      aria-label="Seitennavigation"
      disablePadding
      sx={{
        "--rtm-sidebar-accent": (theme) => theme.palette.mode === "dark"
          ? theme.palette.RomerTMColor?.light ?? "currentColor"
          : theme.palette.primary.main,
        width: "100%",
        display: "grid",
        gap: 0.5,
        px: collapsed ? 1.25 : 1.5,
        py: 1.25,
      }}
    >
      {items.map((item) => {
        const hasChildren = Boolean(item.children?.length)
        const isExpanded = expandedId === item.id
        const isSelected = selectedId === item.id
        const isParentOfSelected = !isSelected && isItemOrChildSelected(item, selectedId)
        const usesFlyout = collapsed && hasChildren

        return (
          <Box key={item.id}>
            <Tooltip
              title={collapsed && !usesFlyout ? item.label : ""}
              placement="right"
              arrow
              disableHoverListener={!collapsed || usesFlyout}
            >
              <ListItemButton
                component="button"
                selected={isSelected || (collapsed && isParentOfSelected)}
                aria-current={isSelected ? "page" : undefined}
                aria-haspopup={usesFlyout ? "menu" : undefined}
                aria-expanded={hasChildren ? (collapsed ? flyoutItem?.id === item.id : isExpanded) : undefined}
                aria-label={collapsed ? item.label : undefined}
                onMouseEnter={(event) => {
                  if (!collapsed) return
                  if (usesFlyout) flyout.open(event.currentTarget, item)
                  else flyout.close()
                }}
                onMouseLeave={() => {
                  if (usesFlyout) flyout.scheduleClose()
                }}
                onClick={(event) => handleParentClick(item, event.currentTarget)}
                sx={{
                  ...rowSx,
                  justifyContent: collapsed ? "center" : "flex-start",
                  px: collapsed ? 0 : 1,
                  minHeight: 46,
                }}
              >
                <Box
                  component="span"
                  aria-hidden
                  sx={{
                    width: 30,
                    height: 30,
                    flexShrink: 0,
                    display: "grid",
                    placeItems: "center",
                    bgcolor: isSelected || isParentOfSelected ? "color-mix(in srgb, currentColor 9%, transparent)" : undefined,
                    borderRadius: "8px",
                    fontSize: "0.8125rem",
                    fontWeight: 700,
                    "& .MuiSvgIcon-root": { fontSize: "1.25rem" },
                  }}
                >
                  {item.icon ?? Array.from(item.label)[0]?.toUpperCase()}
                </Box>
                {!collapsed && (
                  <Typography component="span" variant="body2" sx={{ flex: 1, minWidth: 0, fontWeight: isSelected || isParentOfSelected ? 700 : 500, overflowWrap: "anywhere" }}>
                    {item.label}
                  </Typography>
                )}
                {!collapsed && hasChildren && (
                  <ExpandMoreIcon
                    fontSize="small"
                    sx={{
                      flexShrink: 0,
                      opacity: 0.7,
                      transition: (theme) => theme.transitions.create("transform", { duration: theme.transitions.duration.shortest }),
                      transform: isExpanded ? "rotate(180deg)" : "none",
                      "@media (prefers-reduced-motion: reduce)": { transition: "none" },
                    }}
                  />
                )}
              </ListItemButton>
            </Tooltip>

            {hasChildren && (
              <Collapse in={!collapsed && isExpanded} timeout="auto" unmountOnExit>
                <List
                  component="div"
                  disablePadding
                  sx={{
                    display: "grid",
                    gap: 0.25,
                    mt: 0.5,
                    marginInlineStart: "22px",
                    paddingInlineStart: "10px",
                    borderInlineStart: "1px solid color-mix(in srgb, currentColor 16%, transparent)",
                  }}
                >
                  {item.children!.map((child) => renderChild(child))}
                </List>
              </Collapse>
            )}
          </Box>
        )
      })}
      <HoverMenu
        open={Boolean(flyoutItem)}
        anchorEl={flyout.anchorEl}
        items={flyoutItem?.children ?? []}
        selectedId={selectedId}
        onSelect={handleSelect}
        title={flyoutItem?.label}
        titleSelected={flyoutItem ? selectedId === flyoutItem.id : false}
        onTitleClick={() => flyoutItem && handleSelect(flyoutItem.id)}
        placement="right-start"
        onMouseEnter={flyout.cancelClose}
        onMouseLeave={flyout.scheduleClose}
        onClose={flyout.close}
        onClickAway={(event) => {
          if (flyout.anchorEl?.contains(event.target as Node)) return
          flyout.close()
        }}
      />
    </List>
  )
}

export default SidebarMenu

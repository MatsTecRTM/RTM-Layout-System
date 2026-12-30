import { useState } from "react"
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined"
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined"
import HelpOutlineIcon from "@mui/icons-material/HelpOutline"
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined"
import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import Typography from "@mui/material/Typography"
import type { LayoutMenuItem } from "./LayoutShell"
import PhoneLayout from "./PhoneLayout"
import { ThemeProvider, useThemeContext } from "../../theme/ThemeContext"
import { LogoProvider } from "../logo"
import { NotificationProvider } from "../notification"

interface DemoPage extends LayoutMenuItem {
  description: string
  section: string
  cards: { title: string; description: string; pageId?: string }[]
}

const demoPages: DemoPage[] = [
  {
    id: "overview",
    label: "Übersicht",
    icon: <DashboardOutlinedIcon />,
    description: "Termine und Meldungen an einem Ort. Die wichtigsten Bereiche erreichst du auf dem Handy direkt über die Leiste unten.",
    section: "Schnelleinstieg",
    cards: [
      { title: "Termine", description: "Sieh nach, was als Nächstes ansteht.", pageId: "appointments" },
      { title: "Meldungen", description: "Lies die letzten Updates für deinen Arbeitsbereich.", pageId: "messages" },
      { title: "Hilfe", description: "Hier findest du Hinweise zur Bedienung der Vorlage.", pageId: "help" },
    ],
  },
  {
    id: "appointments",
    label: "Termine",
    icon: <CalendarTodayOutlinedIcon />,
    description: "Hier passt eine kompakte Liste für den nächsten Termin genauso gut hinein wie eine Wochenansicht.",
    section: "Beispieltermine",
    cards: [
      { title: "Team-Check-in", description: "Montag · 09:00 Uhr" },
      { title: "Wochenplanung", description: "Freitag · 11:30 Uhr" },
    ],
  },
  {
    id: "messages",
    label: "Meldungen",
    icon: <NotificationsNoneOutlinedIcon />,
    description: "Ein eigener Bereich für Neuigkeiten, Statusmeldungen oder Aufgaben.",
    section: "Beispielmeldungen",
    cards: [
      { title: "Arbeitsbereich eingerichtet", description: "Header, Navigation und Inhaltsbereich sind bereit für deine Anwendung." },
      { title: "Farbschema wählen", description: "Über das Symbol in der Kopfzeile wechselst du zwischen Hell und Dunkel." },
    ],
  },
  {
    id: "help",
    label: "Hilfe",
    icon: <HelpOutlineIcon />,
    description: "Diese Seite steht im vollständigen Menü, ohne einen Platz in der Schnellnavigation zu belegen.",
    section: "Bedienung",
    cards: [
      { title: "Auf dem Handy", description: "Tippe unten auf Menü, um alle Seiten zu sehen. Bei der Auswahl schließt sich der Drawer." },
      { title: "Auf dem Desktop", description: "Die dauerhafte Seitenleiste lässt sich einklappen. Deine Einstellung bleibt gespeichert." },
    ],
  },
]

const mobilePageIds = ["overview", "appointments", "messages"]

function LayoutDemoContent() {
  const { darkMode, toggleTheme } = useThemeContext()
  const [page, setPage] = useState(demoPages[0])

  const selectPage = (id: string) => {
    const nextPage = demoPages.find((entry) => entry.id === id)
    if (!nextPage) throw new Error(`Unknown layout demo page: ${id}`)
    setPage(nextPage)
    window.scrollTo(0, 0)
  }

  return (
    <PhoneLayout
      productTitle="RTM Layout System"
      pages={demoPages}
      mobilePageIds={mobilePageIds}
      selectedPage={page.id}
      onSelectPage={selectPage}
      mode={darkMode ? "dark" : "light"}
      onToggleTheme={toggleTheme}
      footerProps={{ impressumPath: null, datasecurityPath: null, copyrightText: "RTM Layout System · Demo" }}
    >
      <Box sx={{ maxWidth: 1000, mx: "auto", py: { xs: 1, sm: 3 }, display: "grid", gap: { xs: 2, sm: 3 } }}>
        <Box sx={{ p: { xs: 2.5, sm: 4 }, borderRadius: "20px", bgcolor: "background.paper", border: "1px solid", borderColor: "divider" }}>
          <Typography variant="overline" sx={{ color: "text.secondary", fontWeight: 700, letterSpacing: "0.12em" }}>
            Mobile Vorlage · Demo
          </Typography>
          <Typography component="h1" variant="h4" gutterBottom sx={{ fontWeight: 700, letterSpacing: "-0.03em" }}>
            {page.label}
          </Typography>
          <Typography sx={{ maxWidth: "55ch", color: "text.secondary" }}>{page.description}</Typography>
        </Box>
        <Box component="section" aria-label={page.section}>
          <Typography component="h2" variant="h6" gutterBottom sx={{ fontWeight: 700 }}>{page.section}</Typography>
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" }, gap: 1.5 }}>
            {page.cards.map(({ title, description, pageId }) => (
              <Box key={title} sx={{ p: 2, border: "1px solid", borderColor: "divider", borderRadius: "14px" }}>
                <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 700 }}>{title}</Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>{description}</Typography>
                {pageId && (
                  <Button color="inherit" variant="outlined" onClick={() => selectPage(pageId)} sx={{ mt: 1.5, minHeight: 44, borderRadius: "10px", textTransform: "none" }}>
                    {title} öffnen
                  </Button>
                )}
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </PhoneLayout>
  )
}

function LayoutDemo() {
  return (
    <ThemeProvider>
      <LogoProvider>
        <NotificationProvider>
          <LayoutDemoContent />
        </NotificationProvider>
      </LogoProvider>
    </ThemeProvider>
  )
}

export default LayoutDemo

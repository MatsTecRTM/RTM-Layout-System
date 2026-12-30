import LayoutShell, { type LayoutMenuItem, type LayoutShellProps } from "./LayoutShell"

export interface PhoneLayoutProps extends Omit<LayoutShellProps, "variant"> {
  pages: LayoutMenuItem[]
  mobilePageIds: readonly string[]
  selectedPage: string
  onSelectPage: (pageId: string) => void
}

function PhoneLayout({ productTitle, headerTitle = productTitle, ...props }: PhoneLayoutProps) {
  return <LayoutShell {...props} variant="sidebar" productTitle={productTitle} headerTitle={headerTitle} />
}

export default PhoneLayout

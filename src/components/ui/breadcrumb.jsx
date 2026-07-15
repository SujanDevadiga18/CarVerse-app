import * as React from "react"
import { cn } from "@/lib/utils"

export const Breadcrumb = ({ className, children, ...props }) => (
  <nav aria-label="breadcrumb" className={cn("flex flex-wrap items-center text-sm text-muted-foreground", className)} {...props}>
    {children}
  </nav>
)

export const BreadcrumbList = ({ className, ...props }) => (
  <ol className={cn("flex flex-wrap items-center gap-1.5 break-words text-sm text-muted-foreground sm:gap-2.5", className)} {...props} />
)

export const BreadcrumbItem = ({ className, ...props }) => (
  <li className={cn("inline-flex items-center gap-1.5", className)} {...props} />
)

export const BreadcrumbLink = ({ className, href, ...props }) => {
  const Comp = href ? "a" : "span"
  return (
    <Comp
      href={href}
      className={cn("transition-colors hover:text-foreground", className)}
      {...props}
    />
  )
}

export const BreadcrumbPage = ({ className, ...props }) => (
  <span
    role="link"
    aria-disabled="true"
    aria-current="page"
    className={cn("font-normal text-foreground", className)}
    {...props}
  />
)

export const BreadcrumbSeparator = ({ children, className, ...props }) => (
  <li
    role="presentation"
    aria-hidden="true"
    className={cn("[&>svg]:size-3.5", className)}
    {...props}
  >
    {children || "/"}
  </li>
)

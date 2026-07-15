import * as React from "react"
import { cn } from "@/lib/utils"

export const Menubar = ({ className, ...props }) => (
  <div className={cn("flex h-10 items-center space-x-1 rounded-md border bg-background p-1", className)} {...props} />
)

export const MenubarMenu = ({ ...props }) => <div {...props} />

export const MenubarTrigger = ({ className, ...props }) => (
  <button className={cn("flex cursor-default select-none items-center rounded-sm px-3 py-1.5 text-sm font-medium outline-none focus:bg-accent focus:text-accent-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground", className)} {...props} />
)

import { useToast } from "./use-toast"
import { motion, AnimatePresence } from "framer-motion"
import { X } from "lucide-react"

export function Toaster() {
  const { toasts, dismiss } = useToast()

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-full max-w-sm pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={`p-4 rounded-xl border shadow-lg flex items-start gap-3 bg-white pointer-events-auto ${
              toast.variant === "destructive" ? "border-red-100 bg-red-50 text-red-900" : "border-slate-100 text-slate-900"
            }`}
          >
            <div className="flex-1">
              {toast.title && <h5 className="font-semibold text-sm">{toast.title}</h5>}
              {toast.description && <p className="text-xs text-muted-foreground mt-0.5">{toast.description}</p>}
            </div>
            <button onClick={() => dismiss(toast.id)} className="text-slate-400 hover:text-slate-600 transition-colors">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

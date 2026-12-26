/*
 * Styled building blocks, so you never have to write CSS.
 * They take the same props as the normal HTML elements.
 */
import type { ComponentProps, ReactNode } from 'react'

export function PageTitle({ children }: { children: ReactNode }) {
  return <h1 className="mb-6 text-2xl font-semibold">{children}</h1>
}

export function Input(props: ComponentProps<'input'>) {
  return (
    <input
      className="mb-4 w-full max-w-sm rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
      {...props}
    />
  )
}

export function Button(props: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
      {...props}
    />
  )
}

/** Box for loading, empty and error texts. */
export function Message({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-slate-200 bg-white p-10 text-sm text-slate-600">
      {children}
    </div>
  )
}

/** Use with normal thead, tbody, tr, and the Th and Td below. */
export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">{children}</table>
    </div>
  )
}

export function Th(props: ComponentProps<'th'>) {
  return <th className="bg-slate-50 px-4 py-3 font-medium text-slate-500" {...props} />
}

export function Td(props: ComponentProps<'td'>) {
  return <td className="border-t border-slate-100 px-4 py-3" {...props} />
}

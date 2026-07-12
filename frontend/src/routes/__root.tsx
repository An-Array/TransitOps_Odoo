import * as React from 'react'
import { Outlet, createRootRoute } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'

const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  return (
    <React.Fragment>
      <div className="min-h-screen bg-zinc-50 antialiased">
        <Outlet />
      </div>
      <TanStackRouterDevtools position="bottom-left"/>
    </React.Fragment>
  )
}


export { Route }

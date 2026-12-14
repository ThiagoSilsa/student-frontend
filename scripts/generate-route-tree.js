// Script to generate the TanStack Router route tree (src/routeTree.gen.ts)
// Needed before tsc --noEmit so TypeScript can resolve the types.

import { Generator, getConfig } from '@tanstack/router-generator'

const config = getConfig({ root: process.cwd() })
const generator = new Generator({ config, root: process.cwd() })

generator.run()

#!/usr/bin/env node
import { createConnection, ProposedFeatures } from 'vscode-languageserver/node'
import { serve } from './server'

// The arguments say how to connect: --stdio, --node-ipc, --pipe=NAME, or --socket=PORT.
serve(createConnection(ProposedFeatures.all))

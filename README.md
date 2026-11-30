
# DoorReady MCP Server

A voice-first parcel coordination MCP server for Indian apartment communities.

## Features

- Create parcel records
- Approve or reject COD parcels
- Track parcel status and event history
- Record parcel collection
- Supabase database integration
- Streamable HTTP MCP transport
- Bearer-token endpoint protection

## Tech Stack

- Node.js
- TypeScript
- Model Context Protocol SDK
- Express
- Supabase

## Environment Variables

Configure these privately in your deployment environment:

- PORT
- SUPABASE_URL
- SUPABASE_SERVICE_ROLE_KEY
- MCP_BEARER_TOKEN

Never commit real credentials to GitHub.

## Development

Install dependencies:

npm install

Build:

npm run build

Start:

npm start

## MCP Endpoint

/mcp

## Health Check

/health

## Status

Prototype. Authentication, authorization, database transaction safety, and deployment testing are still required before production use.

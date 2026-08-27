"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Status = "native" | "partial" | "experimental" | "extension" | "no" | "unknown";
type HarnessId =
  | "codex"
  | "claude-code"
  | "opencode"
  | "deepseek"
  | "chatgpt"
  | "claude-desktop"
  | "cursor"
  | "vscode"
  | "gemini";

type Support = {
  status: Status;
  note: string;
  qualifier?: string;
  path?: string;
};

type Capability = {
  id: string;
  name: string;
  shortName: string;
  category: Category;
  description: string;
  keywords: string;
  support: Record<HarnessId, Support>;
};

type Category = "2026" | "Primitives" | "Context" | "Interaction" | "Lifecycle" | "Transport";

const statusMeta: Record<Status, { label: string; symbol: string; description: string }> = {
  native: { label: "Supported", symbol: "●", description: "Works in the documented, normal product path." },
  partial: { label: "Partial", symbol: "◐", description: "Works with a meaningful scope, surface, or fidelity limitation." },
  experimental: { label: "Gated", symbol: "◆", description: "Implemented behind a flag, rollout, or non-default mode." },
  extension: { label: "Extension", symbol: "↗", description: "Available through an adapter, plugin, or host-specific extension." },
  no: { label: "Unsupported", symbol: "×", description: "The host does not advertise or wire this capability." },
  unknown: { label: "Unverified", symbol: "?", description: "Current first-party evidence is not strong enough to call it." },
};

const harnesses: Array<{
  id: HarnessId;
  name: string;
  short: string;
  surface: string;
  version: string;
  evidence: string;
  sourceUrl: string;
  local?: boolean;
  spotlight?: boolean;
}> = [
  {
    id: "codex",
    name: "OpenAI Codex",
    short: "CDX",
    surface: "CLI · app",
    version: "main · 2026-08-26",
    evidence: "Source inspected",
    sourceUrl: "https://github.com/openai/codex/tree/039eb58a0b/codex-rs",
    local: true,
    spotlight: true,
  },
  {
    id: "claude-code",
    name: "Claude Code",
    short: "CLC",
    surface: "CLI",
    version: "2.1.x snapshot",
    evidence: "Source + vendor docs",
    sourceUrl: "https://code.claude.com/docs/en/mcp",
    local: true,
  },
  {
    id: "opencode",
    name: "OpenCode",
    short: "OPN",
    surface: "CLI · app",
    version: "1.18.23",
    evidence: "Source inspected",
    sourceUrl: "https://github.com/anomalyco/opencode/tree/1cc53890dc/packages/opencode/src/mcp",
    local: true,
  },
  {
    id: "deepseek",
    name: "DeepSeek Harness",
    short: "DSH",
    surface: "Host framework",
    version: "0.1.1-rc.2",
    evidence: "Source inspected",
    sourceUrl: "https://github.com/deepseek-ai/deepseek-harness/tree/b150a551b8/packages/mcp/mcp-client",
    local: true,
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    short: "GPT",
    surface: "Web · plugins",
    version: "Current docs",
    evidence: "Vendor docs",
    sourceUrl: "https://learn.chatgpt.com/docs/extend/mcp?surface=cli",
  },
  {
    id: "claude-desktop",
    name: "Claude Desktop",
    short: "CLD",
    surface: "Desktop · web",
    version: "Current docs",
    evidence: "Vendor docs",
    sourceUrl: "https://claude.com/docs/connectors/building",
  },
  {
    id: "cursor",
    name: "Cursor",
    short: "CUR",
    surface: "Editor",
    version: "Current docs",
    evidence: "Vendor docs",
    sourceUrl: "https://cursor.com/docs/mcp",
  },
  {
    id: "vscode",
    name: "VS Code + Copilot",
    short: "VSC",
    surface: "Editor",
    version: "Current docs",
    evidence: "Vendor docs",
    sourceUrl: "https://code.visualstudio.com/api/extension-guides/ai/mcp",
  },
  {
    id: "gemini",
    name: "Gemini CLI",
    short: "GEM",
    surface: "CLI",
    version: "Current source",
    evidence: "Source + vendor docs",
    sourceUrl: "https://geminicli.com/docs/tools/mcp-server/",
  },
];

const s = (status: Status, note: string, qualifier?: string, path?: string): Support => ({
  status,
  note,
  qualifier,
  path,
});

const capabilities: Capability[] = [
  {
    id: "mcp-2026",
    name: "MCP 2026 lifecycle",
    shortName: "2026 lifecycle",
    category: "2026",
    description:
      "The 2026-07-28 era: server/discover, per-request metadata, multi-round-trip results, and opt-in subscriptions.",
    keywords: "2026 07 28 protocol negotiation server discover mrtr modern",
    support: {
      codex: s("experimental", "Implemented as an under-development protocol mode. HTTP can auto-negotiate; stdio also requires an explicit server environment marker.", "Feature flag + server opt-in", "rmcp-client/src/protocol_mode.rs"),
      "claude-code": s("experimental", "Modern negotiation and subscriptions/listen exist in the current runtime, but rollout is gated and stdio defaults to legacy.", "Conditional rollout", "current runtime reconstruction + historical exact source"),
      opencode: s("no", "The host constructs the legacy 1.x client with no modern version-negotiation path.", "Legacy lifecycle", "packages/opencode/src/mcp/index.ts"),
      deepseek: s("no", "No modern discovery or multi-round-trip host wiring is present.", "Legacy lifecycle", "packages/mcp/mcp-client/src/connection.ts"),
      chatgpt: s("unknown", "The web host does not publish a separately testable 2026-07-28 negotiation contract.", "Remote host"),
      "claude-desktop": s("unknown", "Connector documentation does not establish this exact protocol revision for every desktop and hosted path."),
      cursor: s("unknown", "Current docs describe broad MCP support but do not pin 2026-07-28 negotiation behavior."),
      vscode: s("unknown", "VS Code documents full MCP coverage; this dataset has not isolated 2026-07-28 negotiation from legacy behavior."),
      gemini: s("no", "The current host path uses the legacy SDK lifecycle and has no subscriptions/listen implementation.", "Legacy lifecycle"),
    },
  },
  {
    id: "tools",
    name: "Tool discovery & calls",
    shortName: "Tools",
    category: "Primitives",
    description: "Lists server tools, exposes their input schemas to the model, and returns tool results.",
    keywords: "tools list call execution function",
    support: {
      codex: s("native", "Tools are first-class model-callable functions with approval and policy handling.", undefined, "core/src/mcp_tool_call.rs"),
      "claude-code": s("native", "Tools are discovered, approved, and surfaced to the model."),
      opencode: s("native", "Tools are catalogued and converted into OpenCode tool definitions.", undefined, "packages/opencode/src/mcp/catalog.ts"),
      deepseek: s("native", "The MCP package is specifically a tool bridge into the harness registry.", undefined, "packages/mcp/mcp-client/src/tools.ts"),
      chatgpt: s("native", "Remote MCP tools are exposed through installed plugins."),
      "claude-desktop": s("native", "Local and hosted connectors expose MCP tools."),
      cursor: s("native", "Official docs list tools as a supported primitive."),
      vscode: s("native", "VS Code implements MCP tool discovery and invocation."),
      gemini: s("native", "MCP tools are discovered and registered with Gemini CLI."),
    },
  },
  {
    id: "structured-output",
    name: "Structured tool output",
    shortName: "Structured output",
    category: "Primitives",
    description: "Preserves structuredContent and, ideally, respects a server-advertised outputSchema.",
    keywords: "structured content output schema json validation",
    support: {
      codex: s("partial", "structuredContent is retained and model-visible. Some annotations are used, but full outputSchema validation is not confirmed.", "Content preserved", "core/src/mcp_tool_call.rs"),
      "claude-code": s("native", "Structured content is retained; current runtime validates it against outputSchema."),
      opencode: s("partial", "Structured content is preserved, but outputSchema is stripped from host definitions and not validated.", "Schema not surfaced", "packages/opencode/src/mcp/catalog.ts"),
      deepseek: s("native", "Structured content is preserved and supported output schemas are validated.", undefined, "packages/mcp/mcp-client/src/tools.ts"),
      chatgpt: s("partial", "Structured tool content is usable, but behavior depends on the plugin and rendered surface."),
      "claude-desktop": s("partial", "Tool results carry structured content; exact rendering and validation are surface-dependent."),
      cursor: s("partial", "Docs establish tool support, but not a complete outputSchema validation contract."),
      vscode: s("partial", "Structured tool results are supported, but first-party docs do not establish outputSchema validation."),
      gemini: s("partial", "Structured results are accepted; schema enforcement is not established in this dataset."),
    },
  },
  {
    id: "resources",
    name: "Resources",
    shortName: "Resources",
    category: "Primitives",
    description: "Lists and reads URI-addressed server content, including resource templates where supported.",
    keywords: "resources list read templates uri content",
    support: {
      codex: s("native", "List, template, and read operations are exposed as dedicated model tools.", undefined, "core/src/tools/handlers/mcp_resource_spec.rs"),
      "claude-code": s("native", "Resources and templates are discovered and exposed through resource tools."),
      opencode: s("native", "Resources and templates are catalogued and model-exposed.", undefined, "packages/opencode/src/mcp/catalog.ts"),
      deepseek: s("no", "The package README explicitly defers Resources and Prompts.", undefined, "packages/mcp/mcp-client/README.md"),
      chatgpt: s("partial", "App and connector resources are supported, but this is not a general local resource browser.", "Remote/app surface"),
      "claude-desktop": s("native", "Connector documentation explicitly supports resources."),
      cursor: s("native", "Official docs list resources as supported."),
      vscode: s("native", "VS Code exposes server resources in its MCP host."),
      gemini: s("native", "Resources are documented and implemented."),
    },
  },
  {
    id: "prompts",
    name: "Prompts",
    shortName: "Prompts",
    category: "Primitives",
    description: "Discovers server-authored prompt templates and makes them invokable in the host.",
    keywords: "prompts templates slash commands get prompt",
    support: {
      codex: s("no", "No list/get prompts path is exposed by the Codex MCP client host."),
      "claude-code": s("native", "MCP prompts are discovered and exposed as slash commands."),
      opencode: s("native", "Prompts are listed, fetched, and exposed as commands.", undefined, "packages/opencode/src/command/index.ts"),
      deepseek: s("no", "Prompt bridging is explicitly deferred.", undefined, "packages/mcp/mcp-client/README.md"),
      chatgpt: s("unknown", "The plugin host does not document a general prompts surface."),
      "claude-desktop": s("native", "Connector documentation explicitly supports prompts."),
      cursor: s("native", "Official docs list prompts as supported."),
      vscode: s("native", "VS Code supports MCP prompts."),
      gemini: s("native", "Prompts are documented and implemented."),
    },
  },
  {
    id: "server-instructions",
    name: "Server instructions",
    shortName: "Instructions",
    category: "Primitives",
    description: "Uses server-provided instructions from capability negotiation to guide the host or model.",
    keywords: "instructions initialize server guidance",
    support: {
      codex: s("native", "Server instructions are retained in connection metadata and surfaced to the runtime."),
      "claude-code": s("native", "Claude Code documents and consumes server instructions."),
      opencode: s("unknown", "The client receives initialization metadata, but product use of server instructions is not established."),
      deepseek: s("no", "The bridge is intentionally tool-only; no instruction surface is wired."),
      chatgpt: s("unknown", "The web plugin host does not publish a general instructions contract."),
      "claude-desktop": s("unknown", "Connector docs do not establish a consistent instructions surface."),
      cursor: s("unknown", "Current docs do not spell out how server instructions affect the editor agent."),
      vscode: s("native", "Instructions are included in VS Code's documented full MCP host surface."),
      gemini: s("native", "Gemini CLI documents server instructions."),
    },
  },
  {
    id: "roots",
    name: "Workspace roots",
    shortName: "Roots",
    category: "Context",
    description: "Lets a server ask which workspace roots the client is currently operating within.",
    keywords: "roots workspace folders list changed context",
    support: {
      codex: s("no", "Codex sandbox roots are not MCP roots; no MCP ListRoots client capability is advertised."),
      "claude-code": s("native", "Advertises roots, returns the current workspace set, and publishes root changes."),
      opencode: s("native", "Returns one static workspace root; listChanged is not advertised.", "Static root", "packages/opencode/src/mcp/index.ts"),
      deepseek: s("no", "The client is created with empty capabilities."),
      chatgpt: s("unknown", "A browser-hosted plugin has no documented local workspace-roots contract."),
      "claude-desktop": s("unknown", "Roots behavior is not documented consistently across local and hosted connectors."),
      cursor: s("native", "Official docs list roots as supported."),
      vscode: s("native", "VS Code provides workspace roots to MCP servers."),
      gemini: s("native", "Current client source implements roots."),
    },
  },
  {
    id: "sampling",
    name: "Server-requested sampling",
    shortName: "Sampling",
    category: "Context",
    description: "Allows a server to ask the host model for a completion through the MCP client.",
    keywords: "sampling create message model request completion",
    support: {
      codex: s("no", "No sampling capability or createMessage handler is advertised."),
      "claude-code": s("no", "No sampling client capability is advertised."),
      opencode: s("no", "Sampling exists only as commented-out capability code.", undefined, "packages/opencode/src/mcp/index.ts"),
      deepseek: s("no", "The bridge advertises no client capabilities."),
      chatgpt: s("unknown", "Sampling is not documented for the plugin host."),
      "claude-desktop": s("no", "Anthropic's connector protocol support explicitly excludes sampling."),
      cursor: s("unknown", "Current docs do not establish sampling support."),
      vscode: s("native", "VS Code explicitly includes sampling in its MCP host implementation."),
      gemini: s("no", "No sampling host handler is present."),
    },
  },
  {
    id: "elicitation-form",
    name: "Form elicitation",
    shortName: "Form elicitation",
    category: "Interaction",
    description: "Lets a server request structured, user-approved input while a tool flow is in progress.",
    keywords: "elicitation form input request user schema approval",
    support: {
      codex: s("native", "Legacy form elicitation is wired to product approval UI; the 2026 multi-round-trip form path is gated.", "Legacy stable · 2026 gated", "rmcp-client/src/elicitation_client_service.rs"),
      "claude-code": s("native", "Form elicitation has accept, decline, cancel, validation, and hook handling."),
      opencode: s("no", "The elicitation capability and handler are intentionally disabled.", undefined, "packages/opencode/src/mcp/index.ts"),
      deepseek: s("no", "No elicitation capability is advertised."),
      chatgpt: s("unknown", "No general-purpose elicitation contract is published for plugins."),
      "claude-desktop": s("unknown", "Connector documentation does not establish a universal elicitation surface."),
      cursor: s("native", "Official docs list elicitation as supported."),
      vscode: s("native", "VS Code explicitly supports MCP elicitation."),
      gemini: s("no", "The elicitation implementation proposal was not merged."),
    },
  },
  {
    id: "elicitation-url",
    name: "URL elicitation",
    shortName: "URL elicitation",
    category: "Interaction",
    description: "Opens an external URL for a sensitive or out-of-band user flow, then receives completion.",
    keywords: "elicitation url browser external completion notification auth",
    support: {
      codex: s("native", "URL mode is handled with explicit user approval and a completion path.", undefined, "rmcp-client/src/elicitation_client_service.rs"),
      "claude-code": s("native", "URL elicitations include waiting state, completion notifications, and hooks."),
      opencode: s("no", "No elicitation handler is registered."),
      deepseek: s("no", "No elicitation handler is registered."),
      chatgpt: s("unknown", "Remote plugin auth exists, but that is not evidence of protocol URL elicitation."),
      "claude-desktop": s("unknown", "OAuth browser flows exist; protocol URL elicitation is not separately documented."),
      cursor: s("partial", "Elicitation is documented, but URL-mode completion behavior is not separately specified."),
      vscode: s("native", "Included in VS Code's full elicitation surface."),
      gemini: s("no", "No elicitation host wiring is present."),
    },
  },
  {
    id: "mcp-apps",
    name: "MCP Apps / interactive UI",
    shortName: "Apps & UI",
    category: "Interaction",
    description: "Renders tool-provided interactive UI resources rather than flattening them to model text.",
    keywords: "apps ui interactive iframe resource html extension",
    support: {
      codex: s("partial", "UI extensions can be forwarded, but rendering is host-dependent and the broad Apps path remains gated.", "Surface-dependent", "protocol/src/mcp.rs"),
      "claude-code": s("no", "The terminal host has no documented standard MCP Apps renderer."),
      opencode: s("no", "Tool results are converted for the model; no standard Apps renderer is wired."),
      deepseek: s("no", "The tool bridge has no UI host."),
      chatgpt: s("native", "ChatGPT is a first-party MCP Apps host through installed plugins."),
      "claude-desktop": s("native", "Claude's hosted/desktop connector platform documents MCP Apps."),
      cursor: s("native", "Cursor documents MCP Apps support."),
      vscode: s("native", "VS Code includes Apps in its full MCP implementation."),
      gemini: s("no", "The CLI has no MCP Apps rendering surface."),
    },
  },
  {
    id: "live-catalog",
    name: "Live capability updates",
    shortName: "Live updates",
    category: "Lifecycle",
    description: "Actually refetches and republishes changed tool, prompt, or resource catalogs without reconnecting.",
    keywords: "live updates list changed refresh hot reload notifications catalog",
    support: {
      codex: s("partial", "The client receives list_changed notifications but ordinary handlers currently log only; they do not refetch the catalog.", "Notification only", "rmcp-client/src/logging_client_handler.rs"),
      "claude-code": s("native", "Tools, prompts, and resources are invalidated and refetched; current modern subscriptions reopen robustly."),
      opencode: s("partial", "Tool-list changes trigger a relist and catalog event. Prompt and resource lists are not refreshed.", "Tools only", "packages/opencode/src/mcp/index.ts"),
      deepseek: s("partial", "Tool-list changes atomically resync the harness registry. Other primitives are not bridged.", "Tools only", "packages/mcp/mcp-client/src/connection.ts"),
      chatgpt: s("partial", "Approved tool schemas are snapshot-based and require a manual/admin refresh rather than live republishing.", "Manual refresh"),
      "claude-desktop": s("unknown", "Hosted connector docs do not establish list_changed refresh behavior; resource subscriptions are explicitly unsupported."),
      cursor: s("unknown", "Current docs do not state whether list_changed notifications republish every primitive."),
      vscode: s("native", "Dynamic capability updates are part of VS Code's full host implementation."),
      gemini: s("native", "Current source handles tool, resource, and prompt refresh notifications."),
    },
  },
  {
    id: "event-subscriptions",
    name: "2026 event subscriptions",
    shortName: "Event streams",
    category: "Lifecycle",
    description: "Opens opt-in subscriptions/listen streams for named, server-published live events.",
    keywords: "2026 subscriptions listen events stream live notifications",
    support: {
      codex: s("experimental", "The 2026 client has isolated events/stream support behind the modern protocol mode.", "2026 gate", "rmcp-client/tests/mcp_events.rs"),
      "claude-code": s("experimental", "Current runtime implements subscriptions/listen and reconnection inside the gated modern path.", "2026 gate"),
      opencode: s("no", "No subscriptions/listen host path is present."),
      deepseek: s("no", "No modern subscription path is present."),
      chatgpt: s("unknown", "The hosted runtime does not publish this protocol-level behavior."),
      "claude-desktop": s("unknown", "This modern subscription surface is not documented for hosted connectors."),
      cursor: s("unknown", "No first-party 2026 event-subscription claim was captured."),
      vscode: s("unknown", "Full-spec language is broad, but this specific 2026 stream was not isolated."),
      gemini: s("no", "Current source has legacy list refresh, not 2026 subscriptions/listen."),
    },
  },
  {
    id: "stdio",
    name: "Local stdio transport",
    shortName: "stdio",
    category: "Transport",
    description: "Starts and communicates with a local MCP server over standard input/output.",
    keywords: "stdio local command process transport",
    support: {
      codex: s("native", "Local command servers are fully supported."),
      "claude-code": s("native", "Local stdio servers are a primary configuration path."),
      opencode: s("native", "Local stdio servers are supported."),
      deepseek: s("native", "The bridge starts stdio servers with a scrubbed environment."),
      chatgpt: s("no", "The web plugin host only connects to remote servers and does not read local Codex config."),
      "claude-desktop": s("native", "Local JSON and MCPB desktop extensions can run stdio servers."),
      cursor: s("native", "Local stdio servers are documented."),
      vscode: s("native", "Local stdio and additional local transports are supported."),
      gemini: s("native", "Local stdio servers are documented."),
    },
  },
  {
    id: "streamable-http",
    name: "Streamable HTTP",
    shortName: "Streamable HTTP",
    category: "Transport",
    description: "Connects to a remote MCP endpoint over the current HTTP transport.",
    keywords: "remote streamable http sse transport network",
    support: {
      codex: s("native", "Remote Streamable HTTP servers are supported."),
      "claude-code": s("native", "Streamable HTTP is supported alongside deprecated SSE."),
      opencode: s("native", "Tries Streamable HTTP first, then legacy SSE.", undefined, "packages/opencode/src/mcp/index.ts"),
      deepseek: s("native", "Remote Streamable HTTP is one of two supported transports."),
      chatgpt: s("native", "Installed plugins connect to remote MCP endpoints."),
      "claude-desktop": s("partial", "Remote HTTP connectors are brokered through Anthropic's hosted connector path.", "Cloud-brokered"),
      cursor: s("native", "Streamable HTTP is documented."),
      vscode: s("native", "HTTP with SSE fallback and explicit SSE are supported."),
      gemini: s("native", "Streamable HTTP is documented."),
    },
  },
  {
    id: "oauth",
    name: "Remote OAuth",
    shortName: "OAuth",
    category: "Transport",
    description: "Completes protected-resource discovery, browser authorization, token storage, and refresh for remote servers.",
    keywords: "oauth pkce dcr cimd auth bearer token remote",
    support: {
      codex: s("native", "Supports discovery, PKCE, refresh, pre-registration, CIMD, and DCR fallback."),
      "claude-code": s("native", "Supports discovery, PKCE, configured clients, CIMD/DCR, scopes, and refresh."),
      opencode: s("native", "Supports OAuth discovery, PKCE, DCR or pre-registered clients, and token persistence.", undefined, "packages/opencode/src/mcp/oauth-provider.ts"),
      deepseek: s("no", "Arbitrary static headers can carry a token, but there is no OAuth client, browser flow, or token store.", "Manual headers only"),
      chatgpt: s("native", "Plugin installation supports authenticated remote servers."),
      "claude-desktop": s("native", "Hosted remote connectors support OAuth."),
      cursor: s("native", "OAuth is supported for remote servers."),
      vscode: s("native", "OAuth and custom authentication headers are supported."),
      gemini: s("native", "Remote OAuth with discovery and dynamic registration is documented."),
    },
  },
];

const categories: Array<"All" | Category> = [
  "All",
  "2026",
  "Primitives",
  "Context",
  "Interaction",
  "Lifecycle",
  "Transport",
];

function supportsSearch(capability: Capability, query: string) {
  if (!query) return true;
  const haystack = [
    capability.name,
    capability.description,
    capability.category,
    capability.keywords,
    ...Object.values(capability.support).map((cell) => `${cell.note} ${cell.qualifier ?? ""}`),
  ]
    .join(" ")
    .toLowerCase();
  return query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every((token) => haystack.includes(token));
}

export default function Home() {
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [harnessFilter, setHarnessFilter] = useState<"all" | HarnessId>("all");
  const [hideUnknown, setHideUnknown] = useState(false);
  const [selected, setSelected] = useState<{ capabilityId: string; harnessId: HarnessId } | null>(null);

  /* eslint-disable react-hooks/set-state-in-effect -- URL filters are restored
     after hydration so a shared query never changes the server/client markup. */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialQuery = params.get("q");
    const initialCategory = params.get("category");
    const initialHarness = params.get("harness") as HarnessId | null;
    if (initialQuery) setQuery(initialQuery);
    if (initialCategory && categories.includes(initialCategory as (typeof categories)[number])) {
      setCategory(initialCategory as (typeof categories)[number]);
    }
    if (initialHarness && harnesses.some((harness) => harness.id === initialHarness)) {
      setHarnessFilter(initialHarness);
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "/" && document.activeElement?.tagName !== "INPUT") {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === "Escape") {
        if (selected) setSelected(null);
        else {
          setQuery("");
          searchRef.current?.blur();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (category !== "All") params.set("category", category);
    if (harnessFilter !== "all") params.set("harness", harnessFilter);
    const suffix = params.toString();
    window.history.replaceState(null, "", suffix ? `?${suffix}#matrix` : window.location.pathname);
  }, [query, category, harnessFilter]);

  const visibleHarnesses = harnessFilter === "all"
    ? harnesses
    : harnesses.filter((harness) => harness.id === harnessFilter);

  const visibleCapabilities = useMemo(
    () =>
      capabilities.filter((capability) => {
        const categoryMatches = category === "All" || capability.category === category;
        const queryMatches = supportsSearch(capability, query);
        const knownMatch =
          !hideUnknown ||
          visibleHarnesses.some((harness) => capability.support[harness.id].status !== "unknown");
        return categoryMatches && queryMatches && knownMatch;
      }),
    [category, hideUnknown, query, visibleHarnesses],
  );

  const selectedCapability = selected
    ? capabilities.find((capability) => capability.id === selected.capabilityId)
    : undefined;
  const selectedHarness = selected
    ? harnesses.find((harness) => harness.id === selected.harnessId)
    : undefined;
  const selectedSupport =
    selectedCapability && selectedHarness ? selectedCapability.support[selectedHarness.id] : undefined;

  const nativeCells = capabilities.reduce(
    (count, capability) =>
      count + Object.values(capability.support).filter((cell) => cell.status === "native").length,
    0,
  );

  return (
    <main id="top">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="MCP Check home">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          <span>MCP.CHECK</span>
        </a>
        <nav aria-label="Primary navigation">
          <a href="#matrix">Matrix</a>
          <a href="#changes">Changes</a>
          <a href="#method">Method</a>
        </nav>
        <span className="edition"><i /> Dataset 2026.08</span>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">The MCP harness compatibility ledger</p>
          <h1 id="hero-title">Know what works.<br /><em>Before you wire it.</em></h1>
          <p className="lede">
            Source-level answers for the gap between “supports MCP” and
            “supports the exact MCP behavior my server needs.”
          </p>
        </div>
        <div className="signal-panel" aria-label="Protocol signal summary">
          <div className="signal-head"><span>Signal path</span><span>26 AUG 2026</span></div>
          <div className="signal-route">
            <span className="port active">01</span><i /><span>SERVER</span><i /><span className="port active">02</span>
          </div>
          <dl>
            <div><dt>2026 lifecycle</dt><dd>2 gated</dd></div>
            <div><dt>Live catalog refresh</dt><dd>4 wired</dd></div>
            <div><dt>Unknown ≠ no</dt><dd>always</dd></div>
          </dl>
        </div>

        <label className="search-shell">
          <span className="search-glyph" aria-hidden="true">⌕</span>
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search elicitation, 2026, OAuth, live updates…"
            aria-label="Search MCP capabilities"
          />
          {query ? (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search">Clear</button>
          ) : (
            <kbd>/</kbd>
          )}
        </label>
      </section>

      <section className="snapshot" aria-label="Dataset snapshot">
        <div><strong>{String(capabilities.length).padStart(2, "0")}</strong><span>capabilities tracked</span></div>
        <div><strong>{String(harnesses.length).padStart(2, "0")}</strong><span>host surfaces compared</span></div>
        <div><strong>{String(nativeCells).padStart(2, "0")}</strong><span>confirmed native cells</span></div>
        <div><strong>04</strong><span>local source trees inspected</span></div>
      </section>

      <section className="matrix-section" id="matrix">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Compatibility matrix</p>
            <h2>Host behavior,<br />not SDK potential.</h2>
          </div>
          <p className="section-copy">
            Click any cell for the limitation and evidence trail. “Unverified” is deliberate:
            a documentation gap is not a false negative.
          </p>
        </div>

        <div className="toolbar" aria-label="Matrix filters">
          <div className="category-filters" aria-label="Capability category">
            {categories.map((item) => (
              <button
                type="button"
                key={item}
                className={category === item ? "active" : ""}
                onClick={() => setCategory(item)}
                aria-pressed={category === item}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="matrix-options">
            <label>
              <span>Harness</span>
              <select
                value={harnessFilter}
                onChange={(event) => setHarnessFilter(event.target.value as "all" | HarnessId)}
              >
                <option value="all">All harnesses</option>
                {harnesses.map((harness) => (
                  <option value={harness.id} key={harness.id}>{harness.name}</option>
                ))}
              </select>
            </label>
            <label className="check-option">
              <input
                type="checkbox"
                checked={hideUnknown}
                onChange={(event) => setHideUnknown(event.target.checked)}
              />
              <span>Hide all-unknown rows</span>
            </label>
          </div>
        </div>

        <div className="legend" aria-label="Support status legend">
          {(Object.keys(statusMeta) as Status[]).map((status) => (
            <span key={status}><i className={`dot ${status}`} /> {statusMeta[status].label}</span>
          ))}
        </div>

        {/* A focusable scroll region lets keyboard users pan the wide matrix. */}
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
        <div className="matrix-wrap" role="region" aria-label="MCP feature compatibility matrix" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th className="capability-head">Capability <span>{visibleCapabilities.length} shown</span></th>
                {visibleHarnesses.map((harness) => (
                  <th className={harness.spotlight ? "spotlight-col" : ""} key={harness.id}>
                    <button type="button" onClick={() => setHarnessFilter(harness.id)} title={`Show only ${harness.name}`}>
                      <span className="harness-code">{harness.short}</span>
                      <strong>{harness.name}</strong>
                      <small>{harness.surface}</small>
                      {harness.spotlight && <b>You are here</b>}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleCapabilities.map((capability) => (
                <tr key={capability.id}>
                  <th scope="row">
                    <span>{capability.category}</span>
                    <strong>{capability.shortName}</strong>
                    <small>{capability.description}</small>
                  </th>
                  {visibleHarnesses.map((harness) => {
                    const support = capability.support[harness.id];
                    return (
                      <td key={harness.id} className={harness.spotlight ? "spotlight-col" : ""}>
                        <button
                          type="button"
                          className={`support ${support.status}`}
                          onClick={() => setSelected({ capabilityId: capability.id, harnessId: harness.id })}
                          aria-label={`${capability.name} in ${harness.name}: ${statusMeta[support.status].label}`}
                          title={support.note}
                        >
                          <span>{statusMeta[support.status].symbol}</span>
                          <strong>{statusMeta[support.status].label}</strong>
                          {support.qualifier && <small>{support.qualifier}</small>}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          {visibleCapabilities.length === 0 && (
            <div className="empty-state">
              <strong>No matching capability.</strong>
              <button type="button" onClick={() => { setQuery(""); setCategory("All"); }}>Reset filters</button>
            </div>
          )}
        </div>
        <p className="matrix-note">
          Seed dataset · checked 26 Aug 2026 · local source snapshots: Codex, Claude Code, OpenCode, DeepSeek Harness.
        </p>
      </section>

      <section className="changes-section" id="changes">
        <div className="section-heading inverse">
          <div><p className="eyebrow">Source watch</p><h2>What changed<br />under the badge.</h2></div>
          <p className="section-copy">The details that disappear when compatibility is reduced to a single green check.</p>
        </div>
        <div className="change-grid">
          <article>
            <span>01 · CODEX</span>
            <h3>2026 is real—and gated.</h3>
            <p>The 2026-07-28 lifecycle is implemented, with explicit fallback. It is not the default compatibility policy.</p>
            <a href="https://github.com/openai/codex/blob/039eb58a0b/codex-rs/rmcp-client/src/protocol_mode.rs" target="_blank" rel="noreferrer">Open evidence ↗</a>
          </article>
          <article>
            <span>02 · CLAUDE CODE</span>
            <h3>Live means refetched.</h3>
            <p>Legacy list changes invalidate and refetch catalogs; the gated 2026 path opens and reopens explicit subscriptions.</p>
            <a href="https://code.claude.com/docs/en/mcp" target="_blank" rel="noreferrer">Open guide ↗</a>
          </article>
          <article>
            <span>03 · OPENCODE</span>
            <h3>Prompts and resources count.</h3>
            <p>Both are host-exposed, while live refresh currently stops at the tool catalog.</p>
            <a href="https://github.com/anomalyco/opencode/tree/1cc53890dc/packages/opencode/src/mcp" target="_blank" rel="noreferrer">Open evidence ↗</a>
          </article>
          <article>
            <span>04 · DEEPSEEK HARNESS</span>
            <h3>Narrow, but rigorous.</h3>
            <p>The bridge is tools-only, with atomic live tool resync and strong structured-output preservation.</p>
            <a href="https://github.com/deepseek-ai/deepseek-harness/tree/b150a551b8/packages/mcp/mcp-client" target="_blank" rel="noreferrer">Open evidence ↗</a>
          </article>
        </div>
      </section>

      <section className="method-section" id="method">
        <div className="method-lead">
          <p className="eyebrow">Methodology v0.1</p>
          <h2>Evidence over<br />compatibility theatre.</h2>
          <p>
            We score the behavior a user can reach in the host—not methods merely available in a dependency.
            Current source beats a marketing badge; explicit unknowns beat invented certainty.
          </p>
        </div>
        <div className="method-rules">
          {(Object.keys(statusMeta) as Status[]).map((status, index) => (
            <div key={status}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <i className={`dot ${status}`} />
              <strong>{statusMeta[status].label}</strong>
              <p>{statusMeta[status].description}</p>
            </div>
          ))}
        </div>
      </section>

      <footer>
        <div className="footer-brand"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span><strong>MCP.CHECK</strong></div>
        <p>A compatibility ledger for people building real MCP servers.</p>
        <a href="#top">Back to top ↑</a>
      </footer>

      {selected && selectedCapability && selectedHarness && selectedSupport && (
        <div className="drawer-backdrop" role="presentation">
          <button
            className="drawer-scrim"
            type="button"
            aria-label="Close details"
            onClick={() => setSelected(null)}
          />
          <aside
            className="detail-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-title"
          >
            <button className="drawer-close" type="button" onClick={() => setSelected(null)} aria-label="Close details">×</button>
            <div className="drawer-kicker">
              <span className={`status-mark ${selectedSupport.status}`}>{statusMeta[selectedSupport.status].symbol}</span>
              <span>{statusMeta[selectedSupport.status].label}</span>
            </div>
            <p className="drawer-overline">{selectedHarness.name} × {selectedCapability.category}</p>
            <h2 id="detail-title">{selectedCapability.name}</h2>
            <p className="drawer-description">{selectedCapability.description}</p>
            <div className="drawer-verdict">
              <span>Verdict</span>
              <p>{selectedSupport.note}</p>
            </div>
            <dl className="evidence-list">
              <div><dt>Harness surface</dt><dd>{selectedHarness.surface}</dd></div>
              <div><dt>Version/channel</dt><dd>{selectedHarness.version}</dd></div>
              <div><dt>Evidence level</dt><dd>{selectedHarness.evidence}</dd></div>
              <div><dt>Last verified</dt><dd>26 Aug 2026</dd></div>
              {selectedSupport.qualifier && <div><dt>Qualifier</dt><dd>{selectedSupport.qualifier}</dd></div>}
              {selectedSupport.path && <div><dt>Reference</dt><dd><code>{selectedSupport.path}</code></dd></div>}
            </dl>
            <a className="evidence-link" href={selectedHarness.sourceUrl} target="_blank" rel="noreferrer">
              View source or vendor documentation <span>↗</span>
            </a>
            <p className="drawer-footnote">A cell is a versioned observation, not a permanent product promise.</p>
          </aside>
        </div>
      )}
    </main>
  );
}

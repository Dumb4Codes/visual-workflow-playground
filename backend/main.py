import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(
    title="FlowForge — Visual Workflow Playground API",
    description="Pipeline validation and execution simulation",
    version="1.0.0",
)

# ── CORS ──────────────────────────────────────────────────────────────────────
# Railway: set ALLOWED_ORIGINS env var to your Vercel URL
# e.g. ALLOWED_ORIGINS=https://flowforge.vercel.app
# Multiple: ALLOWED_ORIGINS=https://flowforge.vercel.app,https://custom.com
_raw_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000")
ALLOWED_ORIGINS = [o.strip() for o in _raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Models ────────────────────────────────────────────────────────────────────

class Pipeline(BaseModel):
    nodes: list
    edges: list


# ── Graph helpers ─────────────────────────────────────────────────────────────

def build_graph(nodes, edges):
    graph = {node["id"]: [] for node in nodes}
    for edge in edges:
        if edge["source"] in graph:
            graph[edge["source"]].append(edge["target"])
    return graph


def has_cycle(graph):
    """Iterative DFS cycle detection — O(V + E)."""
    WHITE, GRAY, BLACK = 0, 1, 2
    color = {n: WHITE for n in graph}
    for start in graph:
        if color[start] != WHITE:
            continue
        stack = [(start, iter(graph[start]))]
        color[start] = GRAY
        while stack:
            _, children = stack[-1]
            try:
                child = next(children)
                if color.get(child, WHITE) == GRAY:
                    return True
                if color.get(child, WHITE) == WHITE:
                    color[child] = GRAY
                    stack.append((child, iter(graph.get(child, []))))
            except StopIteration:
                node, _ = stack.pop()
                color[node] = BLACK
    return False


def topological_sort(nodes, edges):
    """Kahn's BFS — returns node IDs in valid execution order."""
    graph = build_graph(nodes, edges)
    in_degree = {node["id"]: 0 for node in nodes}
    for edge in edges:
        if edge["target"] in in_degree:
            in_degree[edge["target"]] += 1
    queue = [nid for nid, deg in in_degree.items() if deg == 0]
    order = []
    while queue:
        node = queue.pop(0)
        order.append(node)
        for nb in graph.get(node, []):
            in_degree[nb] -= 1
            if in_degree[nb] == 0:
                queue.append(nb)
    return order if len(order) == len(nodes) else []


# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"status": "ok", "app": "FlowForge API", "version": "1.0.0"}


@app.get("/health")
def health():
    """Railway health check endpoint."""
    return {"status": "healthy"}


@app.post("/pipelines/parse")
def parse_pipeline(pipeline: Pipeline):
    """Validate whether a pipeline is a valid DAG."""
    nodes  = pipeline.nodes
    edges  = pipeline.edges
    cyclic = has_cycle(build_graph(nodes, edges))
    return {
        "num_nodes": len(nodes),
        "num_edges": len(edges),
        "is_dag":    not cyclic,
        "error":     "Pipeline contains a cycle — not a valid DAG." if cyclic else None,
    }


@app.post("/pipelines/execute")
def execute_pipeline(pipeline: Pipeline):
    """Validate and return topological execution order for frontend animation."""
    nodes  = pipeline.nodes
    edges  = pipeline.edges
    cyclic = has_cycle(build_graph(nodes, edges))

    if cyclic:
        return {"success": False, "error": "Cannot execute: pipeline contains a cycle.",
                "execution_order": [], "steps": [], "total_steps": 0}

    order    = topological_sort(nodes, edges)
    node_map = {n["id"]: n.get("type", "unknown") for n in nodes}
    steps    = [{"node_id": nid, "node_type": node_map.get(nid, "unknown"), "step": i + 1}
                for i, nid in enumerate(order)]

    return {"success": True, "error": None,
            "execution_order": order, "steps": steps, "total_steps": len(steps)}
